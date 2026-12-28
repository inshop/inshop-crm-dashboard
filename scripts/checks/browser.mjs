import { chromium } from 'playwright';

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
        return {
          status: response?.status() ?? 0,
          path: pathOf(page.url()),
          apiCalls: api.calls(),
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

// Collects the method, path and status of each API call the page sends, until stopped.
function watchApi(page) {
  const calls = [];
  const listener = (response) => {
    const path = pathOf(response.url());
    if (path.startsWith(API_PREFIX)) {
      calls.push({ method: response.request().method(), path, status: response.status() });
    }
  };
  page.on('response', listener);
  return {
    calls: () => [...calls],
    stop: () => {
      page.off('response', listener);
    },
  };
}

function pathOf(url) {
  return new URL(url).pathname;
}
