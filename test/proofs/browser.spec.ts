import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  chartLastDay,
  freshContext,
  openVisitor,
  pageAddress,
  recordScenario,
  runStep,
  sessionCookieNames,
  signInFormMissing,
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

// A sign-in whose form is missing names the page it is on and its origin, and every line that page shows,
// so a visit that finds no form says what it found instead, and the evidence is not cut when the page closes.
describe('the message of a sign-in whose form is missing', () => {
  const pageShowing = (body: string) => ({
    url: () => 'http://admin.test/dashboard',
    locator: (selector: string) => ({
      innerText: () => Promise.resolve(selector === 'body' ? body : ''),
      evaluateAll: () => Promise.resolve([]),
    }),
  });

  it('names the path, the origin and the lines the page shows', async () => {
    const message = await signInFormMissing(pageShowing('Welcome\nLogout'), {
      message: 'locator.fill: Timeout 30000ms exceeded.',
    });
    expect(message).toBe(
      'locator.fill: Timeout 30000ms exceeded.; the page is at /dashboard on http://admin.test, and shows: Welcome | Logout',
    );
  });

  // The two cases of the old 300-character cut are replaced by this one: the old cut is removed with its
  // behavior. A text longer than that old limit arrives whole, so the message keeps all the visible text.
  it('shows a text longer than 300 characters whole, with no cut', async () => {
    const text = `${'x'.repeat(300)} the end`;
    const message = await signInFormMissing(pageShowing(text), { message: 'fill' });
    expect(message.endsWith(`shows: ${text}`)).toBe(true);
  });
});

// In a run the renderer answers every new context with the same one, so a visit's cookies would reach the
// next visit. The fake browser gives the same context twice, and the first visit's cookie must be cleared
// before the second visit's first page opens.
describe('the browser context of each visit', () => {
  it('starts a visit with no cookie left by the visit before it', async () => {
    const jar: Array<{ name: string; value: string }> = [];
    const context = {
      clearCookies: () => {
        jar.length = 0;
        return Promise.resolve();
      },
      route: () => Promise.resolve(),
    };
    const browser = { newContext: () => Promise.resolve(context) };

    await freshContext(browser, 'http://admin.test/');
    jar.push({ name: 't', value: 'token-value' });
    await freshContext(browser, 'http://admin.test/');

    expect(jar).toStrictEqual([]);
  });
});

// A visit records the address with its query and the browser title, so two visits that differ only in the
// query, or only in the title, give records that differ. The fake browser shows one address and one title.
describe('the address and the title a recording keeps', () => {
  const SCENARIO = {
    path: '/clients',
    steps: [],
    width: 1440,
    time: new Date('2026-01-15T12:00:00Z'),
  };

  function fakeBrowser(address: string, title: string) {
    const page = {
      on: () => undefined,
      off: () => undefined,
      mainFrame: () => ({}),
      clock: { setFixedTime: () => Promise.resolve() },
      goto: () => Promise.resolve(null),
      waitForTimeout: () => Promise.resolve(),
      url: () => address,
      title: () => Promise.resolve(title),
      screenshot: () => Promise.resolve(Buffer.alloc(0)),
      locator: () => ({
        innerText: () => Promise.resolve('Clients'),
        evaluateAll: () => Promise.resolve([]),
      }),
    };
    const context = {
      clearCookies: () => Promise.resolve(),
      route: () => Promise.resolve(),
      newPage: () => Promise.resolve(page),
      close: () => Promise.resolve(),
    };
    return { newContext: () => Promise.resolve(context) };
  }

  const visit = (address: string, title = 'Clients - Admin') =>
    recordScenario(fakeBrowser(address, title), 'http://admin.test/', '/api', SCENARIO);

  it('keeps the query of the address the page shows', async () => {
    const recording = await visit('http://admin.test/clients?orderBy=name&page=2');
    expect(recording.behaviour).toStrictEqual([{ step: 0, path: '/clients?orderBy=name&page=2' }]);
  });

  it('records a different behaviour for two visits that differ only in the query', async () => {
    const byName = await visit('http://admin.test/clients?orderBy=name');
    const byId = await visit('http://admin.test/clients?orderBy=id');
    expect(byId.behaviour).not.toStrictEqual(byName.behaviour);
  });

  it('records the browser title, so two visits that differ only in it record different titles', async () => {
    const first = await visit('http://admin.test/clients', 'Homepage title - v2');
    const second = await visit('http://admin.test/clients', 'Homepage title - v3');
    expect(first.title).toBe('Homepage title - v2');
    expect(second.title).not.toBe(first.title);
  });
});

// A step that says ifShown clicks its element only when the element is visible at that moment, so a
// notice that a page may not open is closed when it shows and skipped when it does not. A step without
// ifShown still clicks, as before. The fake page has one element, visible or hidden, and records clicks.
describe('the click of a scenario step with ifShown', () => {
  const quiet = { inFlight: () => 0, started: () => 0 };
  const pageWith = (visible: boolean) => {
    const clicks: string[] = [];
    const page = {
      locator: (selector: string) => ({
        isVisible: () => Promise.resolve(visible),
        click: () => {
          clicks.push(selector);
          return Promise.resolve();
        },
      }),
      waitForTimeout: () => Promise.resolve(),
    };
    return { page, clicks };
  };
  const notice = { action: 'click' as const, selector: '.mdi-close', ifShown: true };

  it('skips an element that is not visible', async () => {
    const { page, clicks } = pageWith(false);
    await runStep(page, 'http://admin.test', notice, quiet);
    expect(clicks).toStrictEqual([]);
  });

  it('clicks an element that is visible', async () => {
    const { page, clicks } = pageWith(true);
    await runStep(page, 'http://admin.test', notice, quiet);
    expect(clicks).toStrictEqual(['.mdi-close']);
  });

  it('clicks an element that is not visible when the step does not say ifShown', async () => {
    const { page, clicks } = pageWith(false);
    await runStep(page, 'http://admin.test', { action: 'click', selector: '.mdi-close' }, quiet);
    expect(clicks).toStrictEqual(['.mdi-close']);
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

// With no renderer address, a check launches the browser that PARITY_BROWSER names. A path that does not exist is
// refused by its name; a renderer address that refuses connections is refused by the connection, never by the path.
// No browser is installed for these: the launch fails before one starts.
describe('the browser a check launches with no renderer', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('a named browser that does not exist is refused by its path', async () => {
    vi.stubEnv('PARITY_BROWSER', '/no/such/browser');
    await expect(openVisitor('http://admin.test/', undefined)).rejects.toThrow('/no/such/browser');
  });

  it('a renderer address that refuses connections is refused by the connection, not the path', async () => {
    vi.stubEnv('PARITY_BROWSER', '/no/such/browser');
    const failure: unknown = await openVisitor('http://admin.test/', 'http://127.0.0.1:1').then(
      () => undefined,
      (found: unknown) => found,
    );
    expect(failure).toBeInstanceOf(Error);
    expect(failure instanceof Error ? failure.message : '').not.toContain('/no/such/browser');
  });
});

// A record must not depend on the machine that took it: every context names its locale and time zone, and a
// scenario's viewport is added to them, never in their place.
describe('the locale and time zone of every context', () => {
  it('names the locale and time zone of every context', async () => {
    const given: object[] = [];
    const context = { clearCookies: () => Promise.resolve(), route: () => Promise.resolve() };
    const browser = {
      newContext: (options?: object) => {
        given.push(options ?? {});
        return Promise.resolve(context);
      },
    };

    await freshContext(browser, 'http://admin.test/');
    await freshContext(browser, 'http://admin.test/', { viewport: { width: 390, height: 844 } });

    expect(given).toStrictEqual([
      { locale: 'en-US', timezoneId: 'UTC' },
      { locale: 'en-US', timezoneId: 'UTC', viewport: { width: 390, height: 844 } },
    ]);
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
