import { clockNow } from '../../parity/clock.mjs';
import { SESSION_COOKIES } from '../../parity/legacy/front.mjs';
import { PAGES } from '../../parity/pages.mjs';
import { baseUrl, cdpUrl, DEMO } from '../../parity/settings.mjs';
import { runIn } from '../../parity/services.mjs';
import { restoreSnapshot } from '../../parity/snapshot.mjs';
import { openVisitor } from './browser.mjs';
import { finish, runIfMain } from './cli.mjs';

// The smoke check of the old admin: from the fixed data, the old API's services report the fixed
// day, and every page of the admin answers, the sign-in page signed out and the others signed in.
// The judgement reads what the browser visitor and the service calls report. browser.mjs is the
// Playwright adapter that gives it the visitor.
const SIGNED_IN_PATH = '/dashboard';
const DAY_COMMANDS = [
  ['legacy-php', ['php', '-r', 'echo date("Y-m-d");']],
  ['legacy-admin', ['node', '-e', 'process.stdout.write(new Date().toISOString().slice(0, 10))']],
];
// The user forms load the list of languages, which the demo user cannot read: the old API answers
// 403 to that one call, on these two pages, and that refusal is the old behaviour.
const LANGUAGES_REFUSAL = { method: 'GET', path: '/api/proxy/languages', status: 403 };
const EXPECTED_REFUSALS = new Map([
  ['user-create', LANGUAGES_REFUSAL],
  ['user-update', LANGUAGES_REFUSAL],
]);

/**
 * @typedef {{ name: string, path: string }} Page
 * @typedef {{ method: string, path: string, status: number }} ApiCall
 * @typedef {{ path: string, status: number, date?: string, claims?: { iat: number, exp: number } }} Navigation
 * @typedef {{
 *   status: number,
 *   path: string,
 *   apiCalls: ApiCall[],
 *   documents: Navigation[],
 *   sessionCookies: string[],
 * }} Answer
 * @typedef {{
 *   setClock: (time: Date) => Promise<void>,
 *   open: (path: string) => Promise<Answer>,
 *   signIn: (credentials: { login: string, password: string }) => Promise<{ path: string, apiCalls: ApiCall[] }>,
 * }} Visitor
 * @typedef {{
 *   restoreSnapshot: () => Promise<void>,
 *   runIn: (service: string, args: string[]) => Promise<{ stdout: string, exitCode: number }>,
 * }} Services
 */

// Returns the problems of the smoke check, each naming its part. An empty list means every part
// answers. The first two steps stop the check, since the pages depend on them.
/**
 * @param {{ visitor: Visitor, services: Services, now?: Date, pages?: readonly Page[] }} options
 * @returns {Promise<string[]>}
 */
export async function checkLegacySmoke({ visitor, services, now = clockNow(), pages = PAGES }) {
  try {
    await services.restoreSnapshot();
  } catch (error) {
    return [`restore the snapshot (legacy-db): ${messageOf(error)}`];
  }
  const expected = now.toISOString().slice(0, 10);
  const dayProblems = await checkDays(services.runIn, expected);
  if (dayProblems.length > 0) {
    return dayProblems;
  }
  await visitor.setClock(now);
  return checkPages(visitor, pages, expected);
}

async function checkDays(runInService, expected) {
  const problems = [];
  for (const [service, args] of DAY_COMMANDS) {
    const problem = await dayProblem(runInService, service, args, expected);
    if (problem !== undefined) {
      problems.push(problem);
    }
  }
  return problems;
}

async function dayProblem(runInService, service, args, expected) {
  let result;
  try {
    result = await runInService(service, args);
  } catch (error) {
    return `${service} (the day): ${messageOf(error)}`;
  }
  if (result.exitCode !== 0) {
    return `${service} (the day): the command exited ${String(result.exitCode)}`;
  }
  const day = result.stdout.trim();
  return day === expected ? undefined : `${service}: the day is ${day}, not ${expected}`;
}

// The sign-in page is opened signed out, the other pages after signing in. Pages are opened one
// after another, and every problem of every page is reported. The day the admin serves is judged on
// the sign-in page before any other page is opened, and on the last page after them; a wrong day
// is the one problem the check then returns.
async function checkPages(visitor, pages, expected) {
  const [signInPage, ...others] = pages;
  const signInAnswer = await visitor.open(signInPage.path);
  const signInDay = adminDayProblem(signInAnswer, expected);
  if (signInDay !== undefined) {
    return [signInDay];
  }
  const signInProblems = pageProblems(signInPage, signInAnswer);
  if (signInProblems.length > 0) {
    return signInProblems;
  }
  const demoProblems = await signInAsDemo(visitor);
  if (demoProblems.length > 0) {
    return demoProblems;
  }
  const problems = [];
  let latest = signInAnswer;
  for (const page of others) {
    latest = await visitor.open(page.path);
    problems.push(...pageProblems(page, latest));
  }
  const lastDay = adminDayProblem(latest, expected);
  return lastDay === undefined ? problems : [lastDay];
}

// The day the old admin serves, read from the Date header of the latest document of an answer: the
// admin's own clock, with no request of its own. Gives back the problem when the day is not the
// expected one, or when the header is missing or unreadable.
function adminDayProblem(answer, expected) {
  const time = Date.parse(answer.documents.at(-1)?.date ?? '');
  if (Number.isNaN(time)) {
    return 'legacy-admin sends no readable Date header: the day is not checked';
  }
  const day = new Date(time).toISOString().slice(0, 10);
  return day === expected ? undefined : `legacy-admin serves the day ${day}, not ${expected}`;
}

async function signInAsDemo(visitor) {
  const answer = await visitor.signIn(DEMO);
  const problems = [];
  if (answer.path !== SIGNED_IN_PATH) {
    problems.push(`the page stayed at ${answer.path}, not ${SIGNED_IN_PATH}`);
  }
  problems.push(...apiProblems(answer.apiCalls));
  return problems.map((problem) => `sign in as demo: ${problem}`);
}

function pageProblems(page, answer) {
  const problems = [];
  if (answer.status !== 200) {
    problems.push(`answered ${String(answer.status)}, not 200`);
  }
  if (answer.path !== page.path) {
    problems.push(endedAt(page, answer));
  }
  problems.push(...apiProblems(answer.apiCalls, EXPECTED_REFUSALS.get(page.name)));
  return problems.map((problem) => `${page.name} (${page.path}): ${problem}`);
}

// Says what a page that ended at another path shows of its session: the session cookies it holds
// and lacks, by name, the documents it loaded in order (a redirect shows as one more, with the Date
// header the admin sent and the iat and exp of the token it received), and each API call it made
// with its status. No token, cookie value or query string is printed, and of the headers only Date.
function endedAt(page, answer) {
  const present = SESSION_COOKIES.filter((name) => answer.sessionCookies.includes(name));
  const missing = SESSION_COOKIES.filter((name) => !answer.sessionCookies.includes(name));
  const documents = answer.documents.map(documentLabel);
  const calls = answer.apiCalls.map((call) => `${callLabel(call)} ${String(call.status)}`);
  return [
    `ended at ${answer.path}, not ${page.path}`,
    `session cookies present: ${listOf(present)}`,
    `missing: ${listOf(missing)}`,
    `document requests: ${listOf(documents)}`,
    `API calls: ${listOf(calls, 'no API call')}`,
  ].join('; ');
}

function listOf(items, empty = 'none') {
  return items.length > 0 ? items.join(', ') : empty;
}

function documentLabel(doc) {
  const claims = doc.claims
    ? `iat ${String(doc.claims.iat)} exp ${String(doc.claims.exp)}`
    : 'none';
  return `${doc.path} ${String(doc.status)} (Date ${doc.date ?? 'none'}; token ${claims})`;
}

// An API call of the page that answers an error is a problem of the page, and names the call. A
// page with an expected refusal has exactly that call refused and nothing else; without it, or with
// another refused call beside it, the page has problems.
function apiProblems(calls, expected) {
  const refused = calls.filter((call) => call.status >= 400);
  if (expected !== undefined && refused.length === 1 && sameCall(refused[0], expected)) {
    return [];
  }
  const problems = refused.map(
    (call) => `an API call answered ${String(call.status)}: ${callLabel(call)}`,
  );
  if (expected !== undefined && !refused.some((call) => sameCall(call, expected))) {
    problems.unshift(
      `the expected API refusal (${callLabel(expected)}, ${String(expected.status)}) was not made`,
    );
  }
  return problems;
}

function sameCall(call, other) {
  return call.method === other.method && call.path === other.path && call.status === other.status;
}

function callLabel(call) {
  return `${call.method} ${call.path}`;
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

runIfMain(import.meta.url, async () => {
  const browser = await openVisitor(baseUrl(), cdpUrl());
  try {
    finish(
      'legacy-smoke',
      await checkLegacySmoke({
        visitor: browser.visitor,
        services: { restoreSnapshot, runIn },
      }),
    );
  } finally {
    await browser.close();
  }
});
