import { clockNow } from '../../parity/clock.mjs';
import { cdpUrl, DEMO, recordingUrl } from '../../parity/settings.mjs';
import { restoreSnapshot } from '../../parity/snapshot.mjs';
import { openRecorder } from './browser.mjs';
import { finish, messageOf, runIfMain } from './cli.mjs';

// The session check of the old admin, run against the real old system after the snapshot is restored.
// Each visit is recorded by the same browser opener and address as the parity runner. Each failing
// point is reported on its own, and a visit that throws does not stop the others.
const SIGN_IN_PATH = '/';
const DASHBOARD = '/dashboard';
const USER_CREATE = '/user/create';
// The sign-in page's line, as the old admin shows it. A page may uppercase it, so it is compared without case.
const SIGN_IN_TEXT = 'Sign in to start the session';
// The sign-out control of the old admin's app bar: the power button.
const SIGN_OUT_SELECTOR = 'button:has(.mdi-power)';
// The deadline notice the dashboard opens after sign-in when tasks are due (the old admin's
// components/layout/ModalNotDoneTasks.vue, opened when GET /tasks/deadline returns tasks). Its scrim covers the app
// bar, so a user closes it with its close icon before signing out. The step closes it only when it shows
// (ifShown), so a page that opens no notice is not failed here; the sign-out step still needs the app bar. The
// icon's glyph comes from the icon font that the recorder serves (browser.mjs), so the icon shows in a run.
const NOTICE_CLOSE_SELECTOR = '.v-dialog--active .mdi-close';
// The old API's languages list, which the demo user cannot read: the user form's one refused call.
const LANGUAGES_PATH = '/languages';
const WIDTH = 1440;

/**
 * @typedef {import('./browser.mjs').Recording} Recording
 * @typedef {{ record: (scenario: object) => Promise<Recording> }} Recorder
 * @typedef {{ restoreSnapshot: () => Promise<void> }} Services
 * @typedef {{ label: string, scenario: object, judge: (recording: Recording) => string[] }} Visit
 */

// Returns the problems of the session check, each naming its visit and its point. An empty list means
// every visit shows what the old admin should show.
/**
 * @param {{ recorder: Recorder, services: Services, now?: Date }} options
 * @returns {Promise<string[]>}
 */
export async function checkSession({ recorder, services, now = clockNow() }) {
  const day = now.toISOString().slice(0, 10);
  /** @type {Visit[]} */
  const visits = [
    { label: 'signed out', scenario: { path: DASHBOARD, steps: [] }, judge: signedOutProblems },
    {
      label: 'demo dashboard',
      scenario: { user: DEMO, path: DASHBOARD, steps: [], readChart: true },
      judge: (recording) => demoDashboardProblems(recording, day),
    },
    {
      label: 'demo sign-out',
      scenario: {
        user: DEMO,
        path: DASHBOARD,
        steps: [
          { action: 'click', selector: NOTICE_CLOSE_SELECTOR, ifShown: true },
          { action: 'click', selector: SIGN_OUT_SELECTOR },
          { action: 'open', value: DASHBOARD },
        ],
      },
      judge: signedOutAfterProblems,
    },
    {
      label: 'demo user create',
      scenario: { user: DEMO, path: USER_CREATE, steps: [] },
      judge: languagesRefusalProblems,
    },
  ];
  const problems = [];
  for (const visit of visits) {
    problems.push(...(await runVisit(visit, { recorder, services, now })));
  }
  return problems;
}

// Restores the snapshot, records the visit at the fixed time and judges it. A visit that throws is one
// problem of its own, named by its label.
async function runVisit({ label, scenario, judge }, { recorder, services, now }) {
  try {
    await services.restoreSnapshot();
    const recording = await recorder.record({ ...scenario, width: WIDTH, time: now });
    return judge(recording).map((problem) => `${label}: ${problem}`);
  } catch (error) {
    return [`${label}: ${messageOf(error)}`];
  }
}

// Signed out, the dashboard shows the sign-in page, and the page's final path is the sign-in path.
/**
 * @param {Recording} recording
 * @returns {string[]}
 */
function signedOutProblems(recording) {
  const problems = [];
  const finalPath = finalPathOf(recording);
  if (finalPath !== SIGN_IN_PATH) {
    problems.push(`the page showed ${finalPath}, not ${SIGN_IN_PATH}`);
  }
  if (!showsSignIn(recording)) {
    problems.push(`the page does not show '${SIGN_IN_TEXT}'`);
  }
  return problems;
}

// Signed in as demo, the sign-in lands on the dashboard, the dashboard stays there, and the chart's
// last day is the fixed day.
/**
 * @param {Recording} recording
 * @param {string} day the fixed day, YYYY-MM-DD
 * @returns {string[]}
 */
function demoDashboardProblems(recording, day) {
  const problems = [];
  if (recording.signedInPath !== DASHBOARD) {
    problems.push(`the sign-in landed on ${recording.signedInPath ?? 'no path'}, not ${DASHBOARD}`);
  }
  const shown = recording.behaviour[0].path;
  if (shown !== DASHBOARD) {
    problems.push(`the page showed ${shown}, not ${DASHBOARD}`);
  }
  if (recording.chartLastDay !== day) {
    problems.push(`the chart ends on ${recording.chartLastDay ?? 'no day'}, not ${day}`);
  }
  return problems;
}

// Signed in, the sign-out control leaves the sign-in page, and the dashboard opened afterwards shows
// the sign-in page again: the session is gone, not only the page. The notice is closed before the
// sign-out, so the last two entries of the behaviour are those after the sign-out and after the open.
/**
 * @param {Recording} recording
 * @returns {string[]}
 */
function signedOutAfterProblems(recording) {
  const problems = [];
  const afterSignOut = recording.behaviour.at(-2);
  const afterOpen = recording.behaviour.at(-1);
  if (afterSignOut.path !== SIGN_IN_PATH) {
    problems.push(`the sign-out left the page at ${afterSignOut.path}, not ${SIGN_IN_PATH}`);
  }
  if (afterOpen.path !== SIGN_IN_PATH) {
    problems.push(`${DASHBOARD} after the sign-out showed ${afterOpen.path}, not ${SIGN_IN_PATH}`);
  }
  if (!showsSignIn(recording)) {
    problems.push(`the page after the sign-out does not show '${SIGN_IN_TEXT}'`);
  }
  return problems;
}

// The user form's list of languages is refused to the demo user: the old API answers 403 to it.
/**
 * @param {Recording} recording
 * @returns {string[]}
 */
function languagesRefusalProblems(recording) {
  const refused = recording.requests.some(
    (call) => call.method === 'GET' && call.path.startsWith(LANGUAGES_PATH) && call.status === 403,
  );
  return refused ? [] : [`no GET ${LANGUAGES_PATH} answered 403`];
}

function finalPathOf(recording) {
  return recording.behaviour.at(-1)?.path;
}

function showsSignIn(recording) {
  return recording.texts.some((text) => text.toLowerCase().includes(SIGN_IN_TEXT.toLowerCase()));
}

runIfMain(import.meta.url, async () => {
  const { recorder, close } = await openRecorder(
    recordingUrl(process.env, 'legacy'),
    cdpUrl(),
    '/api/proxy',
  );
  try {
    finish('legacy-recording', await checkSession({ recorder, services: { restoreSnapshot } }));
  } finally {
    await close();
  }
});
