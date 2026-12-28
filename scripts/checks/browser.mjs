import { chromium } from 'playwright';
import { SESSION_COOKIES } from '../../parity/legacy/front.mjs';

// The Playwright adapter of the browser check. It opens the old admin in the renderer of the run,
// through CDP, or in a browser of its own when there is none. It reports what the page did, and
// the check in legacy-smoke.mjs judges it. The recorder of the parity suite takes the same pages
// and reports what each scenario's steps show.
const API_PREFIX = '/api/proxy';
const SIGN_IN_PATH = '/';
// The quiet window a recording waits for the page to settle in, and how many windows it waits at most.
const QUIET_WINDOW_MS = 500;
const SETTLE_WINDOWS = 30;
// The viewports a scenario is recorded at, by the width the record names.
const VIEWPORTS = {
  1440: { width: 1440, height: 900 },
  390: { width: 390, height: 844 },
};
/**
 * @typedef {{ action: 'click' | 'fill' | 'press', selector: string, value?: string }} Step
 * @typedef {{ login: string, password: string }} User
 * @typedef {{ path: string, user?: User, steps: Step[], width: number, time: Date }} Scenario
 * @typedef {{ screenshot: Buffer, texts: string[], requests: object[], behaviour: Array<{ step: number, path: string }> }} Recording
 */

/**
 * Opens one page of the browser for the check.
 * @param {string} origin the address of the admin
 * @param {string | undefined} cdpUrl the renderer's address, or undefined for a browser of its own
 * @returns {Promise<{ visitor: object, close: () => Promise<void> }>}
 */
export async function openVisitor(origin, cdpUrl) {
  const browser = await connect(cdpUrl);
  // A new context for each check: the sign-in page must be seen signed out, with no cookie that an
  // earlier run of the renderer left behind.
  const context = await browser.newContext();
  const page = await context.newPage();
  return { visitor: playwrightVisitor(page, origin), close: () => browser.close() };
}

/**
 * Opens the browser of a recording. Each scenario gets its own context, at the viewport of its width.
 * @param {string} origin the address of the admin
 * @param {string | undefined} cdpUrl the renderer's address, or undefined for a browser of its own
 * @param {string} apiPrefix the path prefix of the API of the target: '/api/proxy' or '/api'
 * @returns {Promise<{ recorder: { record: (scenario: Scenario) => Promise<Recording> }, close: () => Promise<void> }>}
 */
export async function openRecorder(origin, cdpUrl, apiPrefix) {
  const browser = await connect(cdpUrl);
  return {
    recorder: { record: (scenario) => recordScenario(browser, origin, apiPrefix, scenario) },
    close: () => browser.close(),
  };
}

/**
 * The address of one page of the admin: the path on the origin, with no doubled slash whether or not
 * the origin ends in one.
 * @param {string} origin
 * @param {string} path
 * @returns {string}
 */
export function pageAddress(origin, path) {
  return new URL(path, origin).href;
}

/**
 * The names, and only the names, of the session cookies among the cookies of an origin.
 * @param {ReadonlyArray<{ name: string, value: string }>} cookies
 * @returns {string[]}
 */
export function sessionCookieNames(cookies) {
  return SESSION_COOKIES.filter((name) => cookies.some((cookie) => cookie.name === name));
}

// Launches a browser of its own, or connects to the renderer of the run when it has one.
function connect(cdpUrl) {
  return cdpUrl === undefined ? chromium.launch() : chromium.connectOverCDP(cdpUrl);
}

function playwrightVisitor(page, origin) {
  return {
    async setClock(time) {
      await page.clock.setFixedTime(time);
    },
    async open(path) {
      const api = watchApi(page);
      try {
        const response = await page.goto(pageAddress(origin, path));
        await page.waitForLoadState('networkidle');
        const cookies = await page.context().cookies(origin);
        return {
          status: response?.status() ?? 0,
          path: pathOf(page.url()),
          apiCalls: api.calls(),
          documents: await api.documents(),
          sessionCookies: sessionCookieNames(cookies),
        };
      } finally {
        api.stop();
      }
    },
    async signIn({ login, password }) {
      const api = watchApi(page);
      try {
        await page.locator('input[name="login"]').fill(login);
        await page.locator('input[name="password"]').fill(password);
        await page.getByRole('button', { name: 'Sign in' }).click();
        // The page leaves the sign-in path when the sign-in is done; a failed one stays on it.
        await page.waitForURL((url) => url.pathname !== SIGN_IN_PATH).catch(() => undefined);
        await page.waitForLoadState('networkidle');
        return { path: pathOf(page.url()), apiCalls: api.calls() };
      } finally {
        api.stop();
      }
    },
  };
}

// Records one scenario at one width: signs in when it has a user, then opens its path and runs its
// steps. The API calls are those after the sign-in, and the context is closed whatever happens.
/**
 * @param {import('playwright').Browser} browser
 * @param {string} origin
 * @param {string} apiPrefix
 * @param {Scenario} scenario
 * @returns {Promise<Recording>}
 */
async function recordScenario(browser, origin, apiPrefix, scenario) {
  const context = await browser.newContext({ viewport: viewportOf(scenario.width) });
  try {
    const page = await context.newPage();
    const tracker = trackRequests(page);
    const visitor = playwrightVisitor(page, origin);
    await visitor.setClock(scenario.time);
    if (scenario.user !== undefined) {
      await signInAs(page, origin, visitor, scenario.user, tracker);
    }
    const api = watchApi(page, { prefix: apiPrefix, payload: true });
    await openPath(page, origin, scenario.path, tracker);
    const behaviour = [{ step: 0, path: pathOf(page.url()) }];
    for (const [index, step] of scenario.steps.entries()) {
      await runStep(page, step, tracker);
      behaviour.push({ step: index + 1, path: pathOf(page.url()) });
    }
    return {
      screenshot: await page.screenshot({ fullPage: true }),
      texts: await visibleTexts(page),
      requests: api.calls(),
      behaviour,
    };
  } finally {
    await context.close();
  }
}

function viewportOf(width) {
  const viewport = VIEWPORTS[width];
  if (viewport === undefined) {
    throw new Error(`no recording viewport for the width ${String(width)}`);
  }
  return viewport;
}

// Opens the sign-in page signed out and signs in through its form. A sign-in that stays on the sign-in
// page fails the scenario, so no recording starts signed out by mistake.
async function signInAs(page, origin, visitor, user, tracker) {
  await openPath(page, origin, SIGN_IN_PATH, tracker);
  const { path } = await visitor.signIn(user);
  // The landing page's requests are part of the sign-in, so they settle before the scenario starts.
  await settle(page, tracker);
  if (path === SIGN_IN_PATH) {
    throw new Error(`the sign-in as ${user.login} stayed on the sign-in page`);
  }
}

async function openPath(page, origin, path, tracker) {
  await page.goto(pageAddress(origin, path));
  await settle(page, tracker);
}

// Runs one step of a scenario on the element its selector names, then waits until the requests the
// action started have finished.
async function runStep(page, { action, selector, value }, tracker) {
  const element = page.locator(selector);
  if (action === 'click') {
    await element.click();
  } else if (action === 'fill') {
    await element.fill(value);
  } else if (action === 'press') {
    await element.press(value);
  } else {
    throw new Error(`no such step action: ${action}`);
  }
  await settle(page, tracker);
}

// The requests of a page: how many are in flight now, and how many have started since it was watched.
// A request is in flight from its start until it finishes or fails.
/**
 * @param {object} page the Playwright page, or a fake of its `on`
 * @returns {{ inFlight: () => number, started: () => number }}
 */
export function trackRequests(page) {
  const pending = new Set();
  let started = 0;
  page.on('request', (request) => {
    started += 1;
    pending.add(request);
  });
  const finish = (request) => {
    pending.delete(request);
  };
  page.on('requestfinished', finish);
  page.on('requestfailed', finish);
  return { inFlight: () => pending.size, started: () => started };
}

// Waits in quiet windows until nothing is in flight and no request started in the last window. A
// window is the page's own wait, so the page settles at its own pace. A page that never settles
// fails the scenario after SETTLE_WINDOWS windows, rather than hanging the run.
/**
 * @param {object} page the Playwright page, or a fake of its `waitForTimeout`
 * @param {{ inFlight: () => number, started: () => number }} tracker
 */
export async function settle(page, tracker) {
  let started = tracker.started();
  for (let window = 0; window < SETTLE_WINDOWS; window += 1) {
    await page.waitForTimeout(QUIET_WINDOW_MS);
    if (tracker.inFlight() === 0 && tracker.started() === started) {
      return;
    }
    started = tracker.started();
  }
  throw new Error(`the page still had requests in flight after ${String(SETTLE_WINDOWS)} windows`);
}

// The lines of the page as a reader sees them, then the values and placeholders of its fields. A
// password field's value is never read, so a typed password never reaches a record.
async function visibleTexts(page) {
  const body = await page.locator('body').innerText();
  const fields = await page.locator('input, textarea').evaluateAll((elements) =>
    elements.map((element) => ({
      value: element.type === 'password' ? '' : element.value,
      placeholder: element.placeholder,
    })),
  );
  return [...body.split('\n'), ...fields.flatMap(({ value, placeholder }) => [value, placeholder])]
    .map((text) => text.trim())
    .filter((text) => text !== '');
}

// Collects the method, path and status of each API call the page sends, and the path, status, Date
// header and token claims of each document the page loads (the navigation and each redirect of it),
// in the order they arrived, until stopped. The claims are read when the documents are asked for: a
// request's own headers leave out its cookies, so they come from its full headers. With payload, a
// call also keeps its query and its body, and its path loses the prefix.
/**
 * @param {object} page the Playwright page, or a fake of its `on`, `off` and `mainFrame`
 * @param {{ prefix?: string, payload?: boolean }} [options]
 */
export function watchApi(page, { prefix = API_PREFIX, payload = false } = {}) {
  const calls = [];
  const documents = [];
  const listener = (response) => {
    const path = pathOf(response.url());
    if (path.startsWith(prefix)) {
      calls.push(payload ? recordedCall(response, prefix) : plainCall(response, path));
    } else if (response.request().isNavigationRequest() && response.frame() === page.mainFrame()) {
      documents.push({
        path,
        status: response.status(),
        date: response.headers().date,
        request: response.request(),
      });
    }
  };
  page.on('response', listener);
  return {
    calls: () => [...calls],
    documents: () => Promise.all(documents.map(withClaims)),
    stop: () => {
      page.off('response', listener);
    },
  };
}

function plainCall(response, path) {
  return { method: response.request().method(), path, status: response.status() };
}

// The call as a record keeps it: its path without the API prefix, with its query, and its body when
// the request has one. A body is read as JSON when it is JSON, and as the raw text otherwise.
function recordedCall(response, prefix) {
  const url = new URL(response.url());
  const request = response.request();
  const call = {
    method: request.method(),
    path: url.pathname.slice(prefix.length) + url.search,
    status: response.status(),
  };
  const text = request.postData();
  return text ? { ...call, body: bodyOf(text) } : call;
}

function bodyOf(text) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

// The document as the check reports it: its request's token claims are read from the full headers.
async function withClaims({ request, ...document }) {
  const headers = await request.allHeaders();
  return { ...document, claims: tokenClaims(headers.cookie) };
}

function pathOf(url) {
  return new URL(url).pathname;
}

// Gives back the iat and exp claims of the token in the t cookie of a request, and never the token:
// the check shows when the admin signed the token and when it expires. Gives back nothing when the
// request holds no t cookie or the cookie is not a token.
/**
 * @param {string | undefined} cookieHeader
 * @returns {{ iat: number, exp: number } | undefined}
 */
export function tokenClaims(cookieHeader) {
  const pair = (cookieHeader ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('t='));
  if (pair === undefined) {
    return undefined;
  }
  try {
    const [, payload] = pair.slice('t='.length).split('.');
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return { iat: claims.iat, exp: claims.exp };
  } catch {
    return undefined;
  }
}
