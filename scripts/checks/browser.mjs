import { chromium } from 'playwright';
import { SESSION_COOKIES } from '../../parity/legacy/front.mjs';
import { browserPath } from '../../parity/settings.mjs';
import { routeRequests } from './page-routes.mjs';

// The Playwright adapter of the browser check. It opens the old admin in the renderer of the run,
// through CDP, or else in the browser the run image names, or Playwright's own Chromium. It reports what the page did, and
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
// The dashboard's statistics call, and the rows of its chart that the day of the chart is read from.
const STATISTICS_PATH = '/users/dashboard';
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
/**
 * @typedef {{ action: 'open', value: string }} OpenStep
 * @typedef {{ action: 'click' | 'fill' | 'press', selector: string, value?: string, ifShown?: boolean }} ActionStep
 * @typedef {OpenStep | ActionStep} Step
 * @typedef {{ login: string, password: string }} User
 * @typedef {{ path: string, user?: User, steps: Step[], width: number, time: Date, readChart?: boolean }} Scenario
 * @typedef {{ screenshot: Buffer, title: string, texts: string[], requests: object[], behaviour: Array<{ step: number, path: string }>, signedInPath?: string, chartLastDay?: string }} Recording
 * @typedef {{ 'hydra:member'?: Array<{ clients_30?: Array<{ name?: string }> }> }} Statistics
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
  const { context } = await freshContext(browser, origin);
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

// Connects to the renderer of the run when it has one. Otherwise launches the browser that PARITY_BROWSER
// names, or Playwright's own Chromium when it names none.
function connect(cdpUrl) {
  return cdpUrl === undefined
    ? chromium.launch({ executablePath: browserPath() })
    : chromium.connectOverCDP(cdpUrl);
}

// Makes the browser context of one visit, with no cookie left by an earlier visit. In a run the renderer
// answers every new context with the same one, so a visit's cookies would reach the next visit unless they
// are cleared here, before its first page opens. The old admin keeps its session in cookies only, so a
// cleared context starts every visit signed out. The context's requests are routed as page-routes.mjs says.
/**
 * @param {{ newContext: (options?: object) => Promise<{ clearCookies: () => Promise<void>, route: (pattern: string, handler: (route: object) => Promise<void>) => Promise<void> }> }} browser the browser, or a fake of its `newContext`
 * @param {string} origin the address of the admin
 * @param {object} [options] the context's options, such as its viewport
 * @returns {Promise<{ context: { newPage: () => Promise<object> }, routes: { refused: () => object[], reset: () => void } }>}
 */
export async function freshContext(browser, origin, options) {
  // A record must not depend on the machine that took it, and the clock file is UTC.
  const context = await browser.newContext({ locale: 'en-US', timezoneId: 'UTC', ...options });
  await context.clearCookies();
  const routes = await routeRequests(context, origin);
  return { context, routes };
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
        await page
          .locator('input[name="login"]')
          .fill(login)
          .catch(async (error) => {
            throw new Error(await signInFormMissing(page, error));
          });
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
// steps. The API calls are those after the sign-in, and the context is closed whatever happens. The
// behaviour keeps each address with its query, and the record keeps the browser title. A signed-in
// scenario also gives the path its sign-in landed on; a scenario that reads the chart also gives the
// chart's last day, from the statistics its page loaded.
/**
 * @param {Parameters<typeof freshContext>[0]} browser the browser, or a fake of its `newContext`
 * @param {string} origin
 * @param {string} apiPrefix
 * @param {Scenario} scenario
 * @returns {Promise<Recording>}
 */
export async function recordScenario(browser, origin, apiPrefix, scenario) {
  const { context, routes } = await freshContext(browser, origin, {
    viewport: viewportOf(scenario.width),
  });
  try {
    const page = await context.newPage();
    const tracker = trackRequests(page);
    const visitor = playwrightVisitor(page, origin);
    await visitor.setClock(scenario.time);
    const signedInPath =
      scenario.user === undefined
        ? undefined
        : await signInAs(page, origin, visitor, scenario.user, tracker);
    // The refusals of the sign-in are not part of the scenario, as its API calls are not.
    routes.reset();
    const api = watchApi(page, { prefix: apiPrefix, payload: true });
    const statistics = scenario.readChart ? watchStatistics(page) : undefined;
    await openPath(page, origin, scenario.path, tracker);
    const behaviour = [{ step: 0, path: addressOf(page.url()) }];
    for (const [index, step] of scenario.steps.entries()) {
      await runStep(page, origin, step, tracker);
      behaviour.push({ step: index + 1, path: addressOf(page.url()) });
    }
    return {
      screenshot: await page.screenshot({ fullPage: true }),
      title: await page.title(),
      texts: await visibleTexts(page),
      requests: [...api.calls(), ...routes.refused()],
      behaviour,
      ...(signedInPath === undefined ? {} : { signedInPath }),
      ...(statistics === undefined ? {} : { chartLastDay: await statistics() }),
    };
  } finally {
    await context.close();
  }
}

// Keeps the last statistics response of the page, and gives back the chart's last day from its body
// when asked. The body is read after the page has settled, so the response has finished.
function watchStatistics(page) {
  let response;
  page.on('response', (found) => {
    if (pathOf(found.url()).endsWith(STATISTICS_PATH)) {
      response = found;
    }
  });
  return async () => {
    const body = response === undefined ? undefined : await response.json().catch(() => undefined);
    return chartLastDay(body);
  };
}

/**
 * The last day of the dashboard chart: the name of the last row of its statistics, which the chart
 * draws in order, as a 'YYYY-MM-DD' day. Gives back nothing when the statistics hold no such row.
 * @param {Statistics | undefined} statistics the body of the statistics response
 * @returns {string | undefined}
 */
export function chartLastDay(statistics) {
  const name = statistics?.['hydra:member']?.[0]?.clients_30?.at(-1)?.name;
  return name !== undefined && DAY_PATTERN.test(name) ? name : undefined;
}

function viewportOf(width) {
  const viewport = VIEWPORTS[width];
  if (viewport === undefined) {
    throw new Error(`no recording viewport for the width ${String(width)}`);
  }
  return viewport;
}

// Opens the sign-in page signed out and signs in through its form. A sign-in that stays on the sign-in
// page fails the scenario, so no recording starts signed out by mistake. Gives back the path the
// sign-in landed on.
async function signInAs(page, origin, visitor, user, tracker) {
  await openPath(page, origin, SIGN_IN_PATH, tracker);
  const { path } = await visitor.signIn(user);
  // The landing page's requests are part of the sign-in, so they settle before the scenario starts.
  await settle(page, tracker);
  if (path === SIGN_IN_PATH) {
    throw new Error(`the sign-in as ${user.login} stayed on the sign-in page`);
  }
  return path;
}

async function openPath(page, origin, path, tracker) {
  await page.goto(pageAddress(origin, path));
  await settle(page, tracker);
}

// Runs one step of a scenario: an open goes to its path in the same context, and any other action
// runs on the element its selector names. A step with ifShown runs only when that element is visible at
// that moment, and is skipped otherwise, so a step can close a notice that a page may not show. Then it
// waits until the requests the step started have finished.
/**
 * @param {object} page the Playwright page, or a fake of its `goto`, `locator` and `waitForTimeout`
 * @param {string} origin
 * @param {Step} step
 * @param {{ inFlight: () => number, started: () => number }} tracker
 */
export async function runStep(page, origin, step, tracker) {
  if (step.action === 'open') {
    await openPath(page, origin, step.value, tracker);
    return;
  }
  const element = page.locator(step.selector);
  if (step.ifShown && !(await element.isVisible())) {
    return;
  }
  if (step.action === 'click') {
    await element.click();
  } else if (step.action === 'fill') {
    await element.fill(step.value);
  } else if (step.action === 'press') {
    await element.press(step.value);
  } else {
    throw new Error(`no such step action: ${step.action}`);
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
  page.on('requestfinished', (request) => pending.delete(request));
  page.on('requestfailed', (request) => pending.delete(request));
  return {
    inFlight: () => pending.size,
    started: () => started,
  };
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

// The message of a sign-in whose form was not found: the error, the path and origin the browser is on, and
// the lines the page shows, so a visit that finds no form says what it found instead. Only the page's
// texts, and the values and placeholders of its fields, are read: never a password value, a cookie or a token.
/**
 * @param {object} page the Playwright page, or a fake of its `url` and `locator`
 * @param {{ message: string }} error the error of the failed fill
 * @returns {Promise<string>}
 */
export async function signInFormMissing(page, error) {
  const lines = await visibleTexts(page).catch(() => []);
  const { origin } = new URL(page.url());
  return `${error.message}; the page is at ${pathOf(page.url())} on ${origin}, and shows: ${lines.join(' | ')}`;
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

// The address of a page as a behaviour keeps it: its path with its query. A page that writes a sort or a
// page number to its address bar shows it there, so the query is part of what a replay must hold.
function addressOf(url) {
  const { pathname, search } = new URL(url);
  return `${pathname}${search}`;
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
