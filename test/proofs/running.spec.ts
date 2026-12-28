import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkDockerfile, checkSmoke } from '../../scripts/checks/smoke.mjs';
import { withTree } from '../support/tree';

// The smoke check starts a server folder the way the image does. A proof points it at a
// fixture that breaks one rule, and at the real Dockerfile.
const ROOT = resolve(import.meta.dirname, '../..');
const FIXTURES = resolve(import.meta.dirname, 'fixtures');
const DOCKERFILE = resolve(ROOT, 'Dockerfile');
// A server whose first start finds its port taken, as a server does when another process holds
// it: it writes the EADDRINUSE error and exits. Its next start answers its page.
// A server that writes more error output than the smoke check keeps, then exits before it listens.
const LONG_ERROR_EXITS = `process.stderr.write('the start of a long error output, '.repeat(40));
process.stderr.write('Error: the database is not reachable\\n');
process.exit(3);
`;
const FIRST_START_TAKEN = `import { existsSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';

if (!existsSync('started')) {
  writeFileSync('started', '');
  process.stderr.write('Error: listen EADDRINUSE: address already in use\\n');
  process.exit(1);
}
createServer((request, response) => {
  response.setHeader('content-type', 'text/html');
  response.end('<!DOCTYPE html><html><body>Home</body></html>');
}).listen(Number(process.env.PORT));
`;

describe('the smoke check refuses a bad server', { timeout: 120_000 }, () => {
  it('refuses a server whose page answers an error', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'answers-error'), DOCKERFILE);
    expect(problems.join('\n')).toContain('the page answers 500, not 200');
  });

  it('refuses a server that never listens', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'never-listens'), DOCKERFILE);
    expect(problems.join('\n')).toContain('the server does not answer');
  });

  it('says how a server ended when it exits before its page answers', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'exits-at-once'), DOCKERFILE);
    expect(problems.join('\n')).toContain('the server does not answer: it exited with code 3');
    expect(problems.join('\n')).toContain('the database is not reachable');
  }, 10_000);

  it('marks the start of its error output when the output is longer than the kept end', async () => {
    const problems = await withTree({ 'server.js': LONG_ERROR_EXITS }, (root) =>
      checkSmoke(root, DOCKERFILE),
    );
    expect(problems.join('\n')).toContain('its start is cut');
    expect(problems.join('\n')).toContain('the database is not reachable');
  }, 10_000);

  it('starts a server again on another port when its first start finds the port taken', async () => {
    const problems = await withTree({ 'server.js': FIRST_START_TAKEN }, (root) =>
      checkSmoke(root, DOCKERFILE),
    );
    expect(problems).toStrictEqual([]);
  });

  it('refuses a server that ignores SIGTERM', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'ignores-sigterm'), DOCKERFILE);
    expect(problems.join('\n')).toContain('does not stop on SIGTERM');
  });

  it('accepts a server that answers its page and exits with 143 on SIGTERM', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'exits-on-sigterm'), DOCKERFILE);
    expect(problems).toStrictEqual([]);
  });

  it('refuses a Dockerfile with no USER', () => {
    expect(checkDockerfile('FROM node:26-bookworm-slim\nCMD ["node", "server.js"]\n')).toHaveLength(
      1,
    );
  });

  it('passes the Dockerfile that sets a non-root USER', () => {
    expect(checkDockerfile(readFileSync(DOCKERFILE, 'utf8'))).toStrictEqual([]);
  });
});
