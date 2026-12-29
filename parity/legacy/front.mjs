// The front of the screens: the old admin as a signed-in user sees it, for the pages the screens
// capture. It sits between the renderer and legacy-admin and changes three things the old admin
// reads from the browser: the session cookies it sets when it signs in (t, rt and roles), the Bearer
// token of its API calls, and the sign-in page, which it signs out. The screens' serve command starts
// it, and in a run the smoke check reaches the old admin through it too (SWARMLOOP_APP_URL is this
// front). In CI the smoke check goes to legacy-admin directly and signs in through the admin's form.
// Beside the front, the same script starts a forwarding listener on FORWARD_PORT, which passes each
// request to legacy-admin as it is: a recording of a run reaches the old admin through it, with the
// old admin's own sign-in and no session added.
import http from 'node:http';
import { runIfMain } from '../../scripts/checks/cli.mjs';
import { frontOf } from '../settings.mjs';

// The cookies the old admin keeps its session in (store/auth.js), which it reads on the server
// (store/index.js, nuxtServerInit).
export const SESSION_COOKIES = ['t', 'rt', 'roles'];
const SIGN_IN_PAGE = '/';
const API_PROXY = '/api/proxy/';

// The front for the settings it is given: the address of legacy-admin, the address of the old API and
// the login it signs in with. A signed-in page reaches legacy-admin with the session of that login, and
// the sign-in page reaches it signed out.
export function createFront(settings) {
  const signIn = cachedSignIn(settings);
  return http.createServer((request, response) => {
    serve(request, response, settings, signIn).catch((error) => {
      answerFailure(response, error);
    });
  });
}

// The forwarding listener: each request goes to legacy-admin with its own cookies and authorization,
// and nothing added, and the old API is never signed in to. A recording reaches the old admin through
// it, so the old admin's own sign-in and sign-out are what the recording sees.
export function createForwarder(settings) {
  return http.createServer((request, response) => {
    passThrough(request, response, settings.upstream).catch((error) => {
      answerFailure(response, error);
    });
  });
}

function answerFailure(response, error) {
  process.stderr.write(`legacy front: ${error.message}\n`);
  if (!response.headersSent) {
    response.writeHead(502, { 'content-type': 'text/plain' });
  }
  response.end('the legacy front could not answer\n');
}

async function serve(request, response, settings, signIn) {
  const { pathname } = new URL(request.url ?? '/', 'http://front');
  const headers = { ...request.headers };
  delete headers.host;
  const others = otherCookies(request.headers.cookie);

  if (pathname === SIGN_IN_PAGE) {
    setCookieHeader(headers, others);
    const expired = SESSION_COOKIES.map((name) => `${name}=; Path=/; Max-Age=0`);
    return forward(request, response, settings.upstream, headers, expired);
  }

  const session = await signIn();
  const values = {
    t: session.token,
    rt: session.refresh_token,
    roles: JSON.stringify(session.roles),
  };
  setCookieHeader(headers, [...others, ...Object.entries(values).map(cookie)]);
  if (pathname.startsWith(API_PROXY)) {
    headers.authorization = `Bearer ${session.token}`;
  }
  const setCookies = Object.entries(values).map(
    ([name, value]) => `${cookie([name, value])}; Path=/`,
  );
  return forward(request, response, settings.upstream, headers, setCookies);
}

// Sends a request on as it came, with its own cookies and authorization, and the old admin's answer back.
function passThrough(request, response, upstream) {
  const headers = { ...request.headers };
  delete headers.host;
  return forward(request, response, upstream, headers, []);
}

// Sends the request on to legacy-admin and the answer back, with the cookies to set added to the
// answer's own.
function forward(request, response, upstream, headers, setCookies) {
  return new Promise((done, fail) => {
    const proxied = http.request(
      upstreamAddress(request.url, upstream),
      { method: request.method, headers },
      (answer) => {
        const answerHeaders = { ...answer.headers };
        const cookies = [...(answer.headers['set-cookie'] ?? []), ...setCookies];
        if (cookies.length > 0) {
          answerHeaders['set-cookie'] = cookies;
        }
        response.writeHead(answer.statusCode ?? 502, answerHeaders);
        answer.on('error', fail);
        answer.pipe(response);
      },
    );
    proxied.on('error', fail);
    response.on('finish', done);
    request.pipe(proxied);
  });
}

// The address on legacy-admin of a request: the path and query the request asks for, on the host of
// the upstream. A request that names another host (an absolute target, or a leading //) keeps its
// path only, so the session is never sent to that host.
function upstreamAddress(requestUrl, upstream) {
  const { pathname, search } = new URL(requestUrl ?? '/', 'http://front');
  const address = new URL(upstream);
  address.pathname = pathname;
  address.search = search;
  return address;
}

function otherCookies(header = '') {
  return header
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part !== '' && !SESSION_COOKIES.includes(part.split('=')[0]));
}

function setCookieHeader(headers, parts) {
  if (parts.length === 0) {
    delete headers.cookie;
  } else {
    headers.cookie = parts.join('; ');
  }
}

function cookie([name, value]) {
  return `${name}=${encodeURIComponent(value)}`;
}

// The sign-in to the old API, made by the first request that needs it and kept for the others. A
// failed sign-in is not kept, so the next request signs in again.
function cachedSignIn(settings) {
  let session;
  return () => {
    session ??= signInTo(settings).catch((error) => {
      session = undefined;
      throw error;
    });
    return session;
  };
}

async function signInTo({ api, username, password }) {
  const answer = await fetch(new URL('/login', api), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!answer.ok) {
    throw new Error(`sign-in to the old API answered ${String(answer.status)}`);
  }
  return answer.json();
}

// Starts the front and its forwarding listener when it is run as a script, which is the screens' serve
// command, with the settings of parity/settings.mjs.
runIfMain(import.meta.url, () => {
  const settings = frontOf();
  createFront(settings).listen(settings.port);
  createForwarder(settings).listen(settings.forwardPort);
});
