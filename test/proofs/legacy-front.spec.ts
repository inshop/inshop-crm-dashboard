import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import http, { type IncomingHttpHeaders, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createForwarder, createFront } from '../../parity/legacy/front.mjs';
import { FORWARD_PORT } from '../../parity/settings.mjs';
import { type Fake, startFake } from '../support/legacy';

// The front of the screens is proven against a fake old admin and a fake old API: the session it
// adds to a signed-in page, the token of the API calls, the signed-out sign-in page, and one sign-in
// for all the pages. The forwarding listener beside it passes each request on as it came.
let admin: Fake;
let api: Fake;
let server: Server | undefined;
let forwarder: Server | undefined;
let origin = '';

beforeEach(async () => {
  admin = await startFake(() => ({ body: { page: 'ok' } }));
  api = await startFake((exchange) => {
    const sent = exchange.body as Record<string, string>;
    return sent.username === 'demo' && sent.password === 'demo'
      ? { body: { token: 'tok-1', refresh_token: 'refresh-1', roles: ['ROLE_ADMIN'] } }
      : { status: 401, body: { code: 401 } };
  });
});

afterEach(async () => {
  server?.close();
  server = undefined;
  forwarder?.close();
  forwarder = undefined;
  await admin.close();
  await api.close();
});

// Listens on a free port of the loopback and gives the origin of the server.
async function listen(target: Server): Promise<string> {
  await new Promise<void>((listening) => {
    target.listen(0, '127.0.0.1', listening);
  });
  return `http://127.0.0.1:${String((target.address() as AddressInfo).port)}`;
}

async function startFront(password = 'demo'): Promise<void> {
  const front: Server = createFront({
    upstream: admin.url,
    api: api.url,
    username: 'demo',
    password,
  });
  server = front;
  origin = await listen(front);
}

// Starts the forwarding listener on the old admin at upstream, and gives its origin.
async function startForwarder(upstream = admin.url): Promise<string> {
  forwarder = createForwarder({ upstream, api: api.url, username: 'demo', password: 'demo' });
  return listen(forwarder);
}

// The cookies of a Cookie header, with each value decoded as the old admin reads it.
function cookiesOf(header: string | undefined): Record<string, string> {
  return Object.fromEntries(
    (header ?? '')
      .split('; ')
      .filter((part) => part !== '')
      .map((part) => {
        const at = part.indexOf('=');
        return [part.slice(0, at), decodeURIComponent(part.slice(at + 1))];
      }),
  );
}

function lastSent(): IncomingHttpHeaders {
  return admin.exchanges.at(-1)?.headers ?? {};
}

// Sends a request with its target written as it is, so an absolute target reaches the front unchanged.
function rawRequest(target: string): Promise<number> {
  return new Promise((answered, failed) => {
    http
      .get({ host: '127.0.0.1', port: Number(new URL(origin).port), path: target }, (answer) => {
        answer.resume();
        answered(answer.statusCode ?? 0);
      })
      .on('error', failed);
  });
}

const ROOT = resolve(import.meta.dirname, '../..');

// Waits until the front answers at its url, within a bounded number of tries. The front is a
// process that starts in its own time, so this is the one wait of these proofs.
async function untilAnswers(url: string, tries = 50): Promise<void> {
  try {
    const answer = await fetch(url);
    await answer.text();
  } catch (error) {
    if (tries <= 1) {
      throw error;
    }
    await new Promise((ready) => setTimeout(ready, 50));
    return untilAnswers(url, tries - 1);
  }
}

describe('the front of the screens', () => {
  it('adds the session of the demo user to a signed-in page and keeps the other cookies', async () => {
    await startFront();

    const answer = await fetch(`${origin}/dashboard`, {
      headers: { cookie: 'locale=de; t=old' },
    });

    expect(cookiesOf(lastSent().cookie)).toStrictEqual({
      locale: 'de',
      t: 'tok-1',
      rt: 'refresh-1',
      roles: '["ROLE_ADMIN"]',
    });
    expect(answer.headers.getSetCookie()).toStrictEqual([
      't=tok-1; Path=/',
      'rt=refresh-1; Path=/',
      'roles=%5B%22ROLE_ADMIN%22%5D; Path=/',
    ]);
  });

  it('adds the Bearer token to the calls of the old admin to its API', async () => {
    await startFront();

    await fetch(`${origin}/api/proxy/client`, { headers: { authorization: 'Bearer stale' } });

    expect(lastSent().authorization).toBe('Bearer tok-1');
  });

  it('signs in to the old API once, for all the pages', async () => {
    await startFront();

    await fetch(`${origin}/dashboard`);
    await fetch(`${origin}/client`);
    await fetch(`${origin}/api/proxy/client`);

    expect(
      api.exchanges.map((exchange) => [exchange.method, exchange.path, exchange.body]),
    ).toStrictEqual([['POST', '/login', { username: 'demo', password: 'demo' }]]);
  });

  it('signs the session out on the sign-in page and keeps the other cookies', async () => {
    await startFront();

    const answer = await fetch(`${origin}/`, {
      headers: { cookie: 'locale=de; t=old; rt=old; roles=old' },
    });

    expect(cookiesOf(lastSent().cookie)).toStrictEqual({ locale: 'de' });
    expect(answer.headers.getSetCookie()).toStrictEqual([
      't=; Path=/; Max-Age=0',
      'rt=; Path=/; Max-Age=0',
      'roles=; Path=/; Max-Age=0',
    ]);
    expect(api.exchanges).toHaveLength(0);
  });

  it('answers 502 and sends nothing to the old admin when the old API refuses the sign-in', async () => {
    await startFront('wrong');

    const answer = await fetch(`${origin}/dashboard`);

    expect(answer.status).toBe(502);
    expect(admin.exchanges).toHaveLength(0);
  });

  it.each(['//other.host/api/proxy/client', 'http://other.host/api/proxy/client'])(
    'sends a request that names another host to the old admin, with the session: %s',
    async (target) => {
      await startFront();

      const status = await rawRequest(target);

      expect(status).toBe(200);
      expect(admin.exchanges.at(-1)?.path).toBe('/api/proxy/client');
      expect(lastSent().authorization).toBe('Bearer tok-1');
    },
  );

  it('passes a request and its answer through the forwarding listener, with no session added', async () => {
    const forwardOrigin = await startForwarder();

    const answer = await fetch(`${forwardOrigin}/dashboard`, {
      headers: { cookie: 'locale=de; t=mine', authorization: 'Bearer mine' },
    });

    expect(await answer.json()).toStrictEqual({ page: 'ok' });
    expect(cookiesOf(lastSent().cookie)).toStrictEqual({ locale: 'de', t: 'mine' });
    expect(lastSent().authorization).toBe('Bearer mine');
    expect(answer.headers.getSetCookie()).toStrictEqual([]);
    expect(api.exchanges).toHaveLength(0);
  });

  it('sends the sign-in page with its cookies as they came, where the front would sign them out', async () => {
    const forwardOrigin = await startForwarder();

    const answer = await fetch(`${forwardOrigin}/`, { headers: { cookie: 't=mine' } });

    expect(cookiesOf(lastSent().cookie)).toStrictEqual({ t: 'mine' });
    expect(answer.headers.getSetCookie()).toStrictEqual([]);
  });

  it('answers 502 when legacy-admin does not answer, as the front does', async () => {
    const gone = await startFake(() => ({ body: {} }));
    await gone.close();
    const forwardOrigin = await startForwarder(gone.url);

    const answer = await fetch(`${forwardOrigin}/dashboard`);

    expect(answer.status).toBe(502);
  });

  it('starts from the serve command of .swarmloop.json and answers at its url', async () => {
    const { screens } = JSON.parse(readFileSync(resolve(ROOT, '.swarmloop.json'), 'utf8')) as {
      screens: { serve: string; url: string };
    };
    const [program, ...args] = screens.serve.split(' ');
    const child = spawn(program, args, {
      cwd: ROOT,
      env: { ...process.env, LEGACY_ADMIN_URL: admin.url, LEGACY_API_URL: api.url },
      stdio: 'inherit',
    });
    try {
      const forwardUrl = `http://localhost:${String(FORWARD_PORT)}`;
      await untilAnswers(screens.url);
      await untilAnswers(forwardUrl);

      const answer = await fetch(`${screens.url}/dashboard`);

      expect(await answer.json()).toStrictEqual({ page: 'ok' });
      expect(cookiesOf(lastSent().cookie).t).toBe('tok-1');

      await fetch(`${forwardUrl}/dashboard`);
      expect(lastSent().cookie).toBeUndefined();
      expect(lastSent().authorization).toBeUndefined();
    } finally {
      child.kill();
    }
  });
});
