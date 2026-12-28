import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { constants } from 'node:os';
import { resolve } from 'node:path';
import { finish, runIfMain } from './cli.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
// Time limits in milliseconds. A server that does not answer or stop in time fails its check;
// the limits are never raised to make a run pass.
const ANSWER_LIMIT_MS = 30000;
const EXIT_LIMIT_MS = 15000;
const POLL_MS = 200;
// The end of a server's error output that a problem line shows, in characters.
const ERROR_TAIL_CHARS = 500;
// The exit code of a process that ends on SIGTERM by itself: Next's server exits with it.
const SIGTERM_EXIT = 128 + constants.signals.SIGTERM;

// Starts the standalone server as the image does, checks that its page answers HTML and that
// it stops on SIGTERM. Takes the server folder and the Dockerfile, so a proof can point it at
// a fixture.
export async function checkSmoke(appDir, dockerfile) {
  const problems = checkDockerfile(readFileSync(dockerfile, 'utf8'));
  const { server, reply } = await startAnswering(appDir, Date.now() + ANSWER_LIMIT_MS);
  if (reply === undefined) {
    await stopServer(server);
    return [...problems, 'the server does not answer'];
  }
  if ('exit' in reply) {
    return [...problems, noAnswerLine(reply.exit)];
  }
  problems.push(...checkPage(reply.answer));
  if (!(await stopServer(server))) {
    problems.push(
      'the server does not stop on SIGTERM with code 0, 143 or SIGTERM in its time limit',
    );
  }
  return problems;
}

// The image must run as a user that is not root: the last USER it sets.
export function checkDockerfile(text) {
  const users = [...text.matchAll(/^USER\s+(\S+)/gm)].map((match) => match[1]);
  const last = users.at(-1);
  return last === undefined || last === 'root' || last === '0'
    ? ['the Dockerfile does not set a non-root USER']
    : [];
}

function checkPage({ status, contentType }) {
  const problems = [];
  if (status !== 200) {
    problems.push(`the page answers ${status}, not 200`);
  }
  if (!contentType.startsWith('text/html')) {
    problems.push('the page is not HTML');
  }
  return problems;
}

// The problem line for a server that ended before its page answered: its exit code or signal,
// and the end of its error output, marked when the start of that output was cut.
function noAnswerLine({ code, signal, errors, cut }) {
  const how = signal === null ? `code ${code}` : `signal ${signal}`;
  const mark = cut
    ? ' (its start is cut: run node server.js in the app folder to see all of it)'
    : '';
  const tail = errors.replace(/\s+/g, ' ').trim() || 'nothing';
  return `the server does not answer: it exited with ${how}${mark}, its error output ends with: ${tail}`;
}

// Starts the server and waits for its answer. A server that ends because its port was taken
// (EADDRINUSE) is started again on another port, while the answer limit lasts.
async function startAnswering(appDir, deadline) {
  let server = await startServer(appDir);
  let reply = await waitForAnswer(server, deadline);
  while (portWasTaken(reply) && Date.now() < deadline) {
    server = await startServer(appDir);
    reply = await waitForAnswer(server, deadline);
  }
  return { server, reply };
}

function portWasTaken(reply) {
  return reply !== undefined && 'exit' in reply && reply.exit.errors.includes('EADDRINUSE');
}

// Starts the server in its folder with the settings the image sets, on a free port. Its error
// output is kept to its end, marked when its start was cut, and read once its streams have closed.
async function startServer(appDir) {
  const port = await freePort();
  const child = spawn(process.execPath, ['server.js'], {
    cwd: appDir,
    env: {
      PATH: process.env.PATH ?? '',
      HOSTNAME: '0.0.0.0',
      NODE_ENV: 'production',
      PORT: String(port),
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  child.stderr.setEncoding('utf8');
  let errors = '';
  let cut = false;
  child.stderr.on('data', (chunk) => {
    errors += chunk;
    if (errors.length > ERROR_TAIL_CHARS) {
      errors = errors.slice(-ERROR_TAIL_CHARS);
      cut = true;
    }
  });
  const exited = new Promise((settle) => {
    child.on('close', (code, signal) => settle({ code, signal, errors, cut }));
  });
  return { child, base: `http://127.0.0.1:${port}`, exited };
}

// Waits until the page answers, the server ends, or the answer limit runs out. It returns
// { answer }, { exit } or undefined. Each request and each pause races the server's end, so a
// request that hangs does not hold the check once the server has ended.
async function waitForAnswer(server, deadline) {
  const ended = server.exited.then((exit) => ({ exit }));
  while (Date.now() < deadline) {
    const reply = await Promise.race([ended, requestPage(server.base)]);
    if (reply !== undefined) {
      return reply;
    }
    await Promise.race([ended, sleep(POLL_MS)]);
  }
  return undefined;
}

// Asks the page once. It returns { answer } with its status and type, or undefined when the
// request fails.
async function requestPage(base) {
  try {
    const response = await fetch(`${base}/`);
    await response.text();
    return {
      answer: { status: response.status, contentType: response.headers.get('content-type') ?? '' },
    };
  } catch {
    return undefined;
  }
}

// Sends SIGTERM and waits for the exit. The stop is clean when the process ends in time with
// code 0, with the SIGTERM exit code, or by SIGTERM; otherwise it is killed and the stop is not clean.
async function stopServer(server) {
  server.child.kill('SIGTERM');
  const exit = await waitFor(server.exited, EXIT_LIMIT_MS);
  if (exit === undefined) {
    server.child.kill('SIGKILL');
    await waitFor(server.exited, EXIT_LIMIT_MS);
    return false;
  }
  return exit.code === 0 || exit.code === SIGTERM_EXIT || exit.signal === 'SIGTERM';
}

// Resolves with the value of the promise, or undefined when the limit runs out first.
async function waitFor(promise, limitMs) {
  let timer;
  const limit = new Promise((settle) => {
    timer = setTimeout(() => settle(undefined), limitMs);
  });
  const value = await Promise.race([promise, limit]);
  clearTimeout(timer);
  return value;
}

function sleep(ms) {
  return new Promise((settle) => setTimeout(settle, ms));
}

function freePort() {
  return new Promise((settle, reject) => {
    const probe = createServer();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      const port = typeof address === 'object' && address !== null ? address.port : 0;
      probe.close(() => settle(port));
    });
  });
}

runIfMain(import.meta.url, async () => {
  const [appDir = resolve(ROOT, '.next/standalone'), dockerfile = resolve(ROOT, 'Dockerfile')] =
    process.argv.slice(2);
  finish('smoke', await checkSmoke(appDir, dockerfile));
});
