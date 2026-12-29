import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// The old admin loads its icon font and its Roboto font from two outside hosts, which a run's browser cannot
// reach. The browser answers those addresses from the pinned packages, so the icons and the text show the same
// in every run, and refuses every other request to a host that is not the target's. A refused request is
// recorded with its full address and status 0, so a replay compares it.
const require = createRequire(import.meta.url);
const MDI_CSS_DIR = dirname(require.resolve('@mdi/font/css/materialdesignicons.min.css'));
const MDI_FONTS_DIR = join(dirname(MDI_CSS_DIR), 'fonts');
const ROBOTO_DIR = dirname(require.resolve('@fontsource/roboto/index.css'));
const ROBOTO_FILES_DIR = join(ROBOTO_DIR, 'files');
const ICON_HOST = 'cdn.jsdelivr.net';
const FONT_HOST = 'fonts.googleapis.com';
// Each prefix of a stubbed host, with the folder of the package it reads its files from.
const PREFIXES = [
  { host: ICON_HOST, prefix: '/npm/@mdi/font@latest/css/', dir: MDI_CSS_DIR },
  { host: ICON_HOST, prefix: '/npm/@mdi/font@latest/fonts/', dir: MDI_FONTS_DIR },
  { host: FONT_HOST, prefix: '/files/', dir: ROBOTO_FILES_DIR },
];
const FILE_NAME = /^[\w.-]+$/;
// The Roboto weights of a family name, as in Roboto:100,500 or Roboto:wght@100;500; the package has each one
// of 100 to 900 as a stylesheet of its own. A family that names no weight gets the regular one.
const WEIGHT = /[1-9]00/g;
const REGULAR_WEIGHT = '400';

/**
 * Routes every request of a browser context: the stubbed addresses are answered from the packages, the
 * target's own host is passed on, and any other request is refused and kept for the recording.
 * @param {{ route: (pattern: string, handler: (route: object) => Promise<void>) => Promise<void> }} context
 * @param {string} origin the address of the target
 * @returns {Promise<{ refused: () => Array<{ method: string, path: string, status: number }>, reset: () => void }>}
 */
export async function routeRequests(context, origin) {
  const target = new URL(origin).host;
  let refused = [];
  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const answer = await answerOf(url);
    if (answer !== undefined) {
      await route.fulfill(answer);
    } else if (url.host === target) {
      await route.continue();
    } else {
      refused.push({ method: request.method(), path: url.href, status: 0 });
      await route.abort();
    }
  });
  return {
    refused: () => [...refused],
    // Forgets the refusals so far, so a recording starts with the requests of its own part of the visit.
    reset: () => {
      refused = [];
    },
  };
}

// What answers an address the packages hold: the Roboto stylesheet for the weights its family names, or a
// package file. Undefined when no package holds the address.
async function answerOf(url) {
  if (url.host === FONT_HOST && url.pathname === '/css') {
    return {
      body: await robotoStylesheet(url.searchParams.get('family') ?? ''),
      contentType: 'text/css',
    };
  }
  const file = fileOf(url);
  return file === undefined ? undefined : { path: file };
}

// The Roboto stylesheet of the weights a family names, one after the other, in the order the family gives them.
async function robotoStylesheet(family) {
  const weights = [...new Set(family.match(WEIGHT) ?? [REGULAR_WEIGHT])];
  const sheets = await Promise.all(
    weights.map((weight) => readFile(join(ROBOTO_DIR, `${weight}.css`), 'utf8')),
  );
  return sheets.join('\n');
}

// The package file that answers an address, or undefined when no package holds it.
function fileOf(url) {
  const stub = PREFIXES.find(
    ({ host, prefix }) => url.host === host && url.pathname.startsWith(prefix),
  );
  if (stub === undefined) {
    return undefined;
  }
  const name = url.pathname.slice(stub.prefix.length);
  return FILE_NAME.test(name) ? join(stub.dir, name) : undefined;
}
