import { describe, expect, it } from 'vitest';
import {
  chartLastDay,
  pageAddress,
  sessionCookieNames,
  tokenClaims,
  watchApi,
} from '../../scripts/checks/browser.mjs';

// The dashboard's chart is drawn from the rows of its statistics in order, and its last day is the
// name of the last row. The rows of the old API end on the database's current day.
describe('the last day of the dashboard chart', () => {
  const statistics = (names: string[]) => ({
    'hydra:member': [
      {
        clients_30: names.map((name, index) => ({ name, cnt: index })),
        events_30: [],
      },
    ],
  });

  it('gives the day of the last row of the statistics, as the chart draws it', () => {
    expect(chartLastDay(statistics(['2026-11-29', '2026-12-27', '2026-12-28']))).toBe('2026-12-28');
  });

  it('gives nothing when the statistics hold no row', () => {
    expect(chartLastDay(statistics([]))).toBeUndefined();
    expect(chartLastDay({ 'hydra:member': [] })).toBeUndefined();
    expect(chartLastDay(undefined)).toBeUndefined();
  });

  it('gives nothing when the last row is not a day', () => {
    expect(chartLastDay(statistics(['2026-12-28', 'today']))).toBeUndefined();
  });
});

// The browser visitor opens each page at the admin's address plus the page's path. An address that
// ends in a slash must not give a doubled one: the front cannot read a path of "//" and answers 502.
describe('the browser visitor address of a page', () => {
  it('opens the sign-in page at an origin that ends in a slash, with no doubled slash', () => {
    expect(pageAddress('http://127.0.0.1:3100/', '/')).toBe('http://127.0.0.1:3100/');
  });

  it('opens another page the same way, whether or not the origin ends in a slash', () => {
    expect(pageAddress('http://127.0.0.1:3100/', '/calendar')).toBe(
      'http://127.0.0.1:3100/calendar',
    );
    expect(pageAddress('http://127.0.0.1:3100', '/calendar')).toBe(
      'http://127.0.0.1:3100/calendar',
    );
  });
});

// The session cookies a page reports are named, never valued: cookies with values give back only
// the names of the session cookies, in the order of the session.
describe('the session cookies a page reports', () => {
  it('gives back only the names of the session cookies, not their values', () => {
    const cookies = [
      { name: 'rt', value: 'refresh-value' },
      { name: 'csrf', value: 'other-value' },
      { name: 't', value: 'token-value' },
    ];

    expect(sessionCookieNames(cookies)).toStrictEqual(['t', 'rt']);
  });

  it('gives back none when the page holds no session cookie', () => {
    expect(sessionCookieNames([{ name: 'csrf', value: 'other-value' }])).toStrictEqual([]);
  });
});

// The token of a request is read for its iat and exp claims only: the check shows when the admin
// signed the token and when it expires, and the token itself is never given back.
describe('the token claims of a request', () => {
  const payload = Buffer.from(
    JSON.stringify({ iat: 1768478400, exp: 1768507200, username: 'demo' }),
  ).toString('base64url');
  const token = `eyJhbGciOiJub25lIn0.${payload}.`;

  it('gives back the iat and exp of the token in the t cookie, and no other part of it', () => {
    expect(tokenClaims(`rt=refresh-value; t=${token}`)).toStrictEqual({
      iat: 1768478400,
      exp: 1768507200,
    });
  });

  it('gives back none when the request holds no t cookie', () => {
    expect(tokenClaims('rt=refresh-value')).toBeUndefined();
    expect(tokenClaims(undefined)).toBeUndefined();
  });

  it('gives back none when the t cookie is not a token', () => {
    expect(tokenClaims('t=not-a-token')).toBeUndefined();
  });
});

// The documents a page loads, as the visitor reports them: each with its Date header and the claims
// of the token its request carried. The request's own headers leave out cookies, so the fake gives
// the cookie only through the full headers, as Playwright does.
describe('the documents a page loads, with their token claims', () => {
  const payload = Buffer.from(JSON.stringify({ iat: 1768478400, exp: 1768507200 })).toString(
    'base64url',
  );
  const token = `eyJhbGciOiJub25lIn0.${payload}.`;
  const DATE = 'Thu, 15 Jan 2026 12:02:32 GMT';

  // A fake page whose listener is kept, so a case can send it responses in order.
  function fakePage() {
    const frame = {};
    const listeners: Array<(response: unknown) => void> = [];
    const page = {
      mainFrame: () => frame,
      on: (_event: string, listener: (response: unknown) => void) => {
        listeners.push(listener);
      },
      off: () => undefined,
    };
    const send = (response: unknown) => {
      listeners.forEach((listener) => {
        listener(response);
      });
    };
    return { frame, page, send };
  }

  // A navigation response of the page: its request carries the cookie only in its full headers.
  function documentResponse(frame: object, path: string, withToken: boolean) {
    const request = {
      method: () => 'GET',
      isNavigationRequest: () => true,
      headers: () => ({}),
      allHeaders: () =>
        Promise.resolve(withToken ? { cookie: `rt=refresh-value; t=${token}` } : {}),
    };
    return {
      url: () => `http://admin${path}`,
      status: () => 302,
      headers: () => ({ date: DATE }),
      request: () => request,
      frame: () => frame,
    };
  }

  it('gives back each document in the order it arrived, with the claims of its token', async () => {
    const { frame, page, send } = fakePage();
    const api = watchApi(page);
    send(documentResponse(frame, '/history', true));
    send(documentResponse(frame, '/', false));

    expect(await api.documents()).toStrictEqual([
      { path: '/history', status: 302, date: DATE, claims: { iat: 1768478400, exp: 1768507200 } },
      { path: '/', status: 302, date: DATE, claims: undefined },
    ]);
  });
});
