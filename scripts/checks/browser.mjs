import { chromium } from 'playwright';
import { SESSION_COOKIES } from '../../parity/legacy/front.mjs';

// The Playwright adapter of the browser check. It opens the old admin in the renderer of the run,
// through CDP, or in a browser of its own when there is none. It reports what the page did, and
// the check in legacy-smoke.mjs judges it.
const API_PREFIX = '/api/proxy';
const SIGN_IN_PATH = '/';

/**
 * Opens one page of the browser for the check.
 * @param {string} origin the address of the admin
 * @param {string | undefined} cdpUrl the renderer's address, or undefined for a browser of its own
 * @returns {Promise<{ visitor: object, close: () => Promise<void> }>}
 */
export async function openVisitor(origin, cdpUrl) {
  const browser =
    cdpUrl === undefined ? await chromium.launch() : await chromium.connectOverCDP(cdpUrl);
  // A new context for each check: the sign-in page must be seen signed out, with no cookie that an
  // earlier run of the renderer left behind.
  const context = await browser.newContext();
  const page = await context.newPage();
  return { visitor: playwrightVisitor(page, origin), close: () => browser.close() };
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

// Collects the method, path and status of each API call the page sends, and the path, status, Date
// header and token claims of each document the page loads (the navigation and each redirect of it),
// in the order they arrived, until stopped. The claims are read when the documents are asked for: a
// request's own headers leave out its cookies, so they come from its full headers.
/**
 * @param {object} page the Playwright page, or a fake of its `on`, `off` and `mainFrame`
 */
export function watchApi(page) {
  const calls = [];
  const documents = [];
  const listener = (response) => {
    const path = pathOf(response.url());
    if (path.startsWith(API_PREFIX)) {
      calls.push({ method: response.request().method(), path, status: response.status() });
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
