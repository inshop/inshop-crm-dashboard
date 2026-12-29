import { describe, expect, it } from 'vitest';
import { checkSession } from '../../scripts/checks/parity-session.mjs';

// The session check judges what the recorder reports. The cases give it a fake recorder whose visits
// answer as the case says: each kind of visit (signed out, the demo dashboard, the sign-out, the user
// form) has its own recording, and a case changes one point of one of them.
const NOW = new Date('2026-01-15T12:00:00Z');
const DAY = '2026-01-15';
const SIGN_IN_TEXT = 'Sign in to start the session';

interface Behaviour {
  step: number;
  path: string;
}

interface Call {
  method: string;
  path: string;
  status: number;
}

interface Recording {
  screenshot: Buffer;
  title: string;
  texts: string[];
  requests: Call[];
  behaviour: Behaviour[];
  signedInPath?: string;
  chartLastDay?: string;
}

interface Shape {
  user?: unknown;
  readChart?: boolean;
  steps: unknown[];
}

const SIGNED_OUT: Recording = {
  screenshot: Buffer.alloc(0),
  title: 'Dashboard - Admin',
  texts: [SIGN_IN_TEXT],
  requests: [],
  behaviour: [{ step: 0, path: '/' }],
};

const DEMO_DASHBOARD: Recording = {
  screenshot: Buffer.alloc(0),
  title: 'Dashboard - Admin',
  texts: ['Dashboard'],
  requests: [],
  behaviour: [{ step: 0, path: '/dashboard' }],
  signedInPath: '/dashboard',
  chartLastDay: DAY,
};

const SIGNED_OUT_AFTER: Recording = {
  screenshot: Buffer.alloc(0),
  title: 'Dashboard - Admin',
  texts: [SIGN_IN_TEXT],
  requests: [],
  behaviour: [
    { step: 0, path: '/dashboard' },
    { step: 1, path: '/dashboard' },
    { step: 2, path: '/' },
    { step: 3, path: '/' },
  ],
};

const USER_CREATE: Recording = {
  screenshot: Buffer.alloc(0),
  title: 'Dashboard - Admin',
  texts: ['New user'],
  requests: [{ method: 'GET', path: '/languages?lang=en', status: 403 }],
  behaviour: [{ step: 0, path: '/user/create' }],
};

// A recorder whose visits answer with the given recordings, each kind replaced by the case's own.
function fakeRecorder(
  overrides: Partial<
    Record<'signedOut' | 'dashboard' | 'signOut' | 'userCreate', Recording | Error>
  > = {},
) {
  const answers = {
    signedOut: overrides.signedOut ?? SIGNED_OUT,
    dashboard: overrides.dashboard ?? DEMO_DASHBOARD,
    signOut: overrides.signOut ?? SIGNED_OUT_AFTER,
    userCreate: overrides.userCreate ?? USER_CREATE,
  };
  return {
    record: (scenario: object) => {
      const shape = scenario as Shape;
      const answer =
        shape.user === undefined
          ? answers.signedOut
          : shape.readChart === true
            ? answers.dashboard
            : shape.steps.length > 0
              ? answers.signOut
              : answers.userCreate;
      return answer instanceof Error ? Promise.reject(answer) : Promise.resolve(answer);
    },
  };
}

const services = { restoreSnapshot: () => Promise.resolve() };

const check = (recorder: ReturnType<typeof fakeRecorder>) =>
  checkSession({ recorder, services, now: NOW });

describe('the session check of the old admin', () => {
  it('gives no problem when every visit shows what the old admin should show', async () => {
    expect(await check(fakeRecorder())).toStrictEqual([]);
  });

  it('reports a signed-out visit that shows a signed-in page, on its path and its texts', async () => {
    const signedIn: Recording = {
      ...SIGNED_OUT,
      texts: ['Dashboard'],
      behaviour: [{ step: 0, path: '/dashboard' }],
    };

    expect(await check(fakeRecorder({ signedOut: signedIn }))).toStrictEqual([
      'signed out: the page showed /dashboard, not /',
      `signed out: the page does not show '${SIGN_IN_TEXT}'`,
    ]);
  });

  it('reports a sign-in that lands somewhere other than the dashboard', async () => {
    const landedElsewhere: Recording = {
      ...DEMO_DASHBOARD,
      signedInPath: '/',
      behaviour: [{ step: 0, path: '/' }],
    };

    expect(await check(fakeRecorder({ dashboard: landedElsewhere }))).toStrictEqual([
      'demo dashboard: the sign-in landed on /, not /dashboard',
      'demo dashboard: the page showed /, not /dashboard',
    ]);
  });

  it('reports a sign-out that leaves the dashboard showing after the open', async () => {
    const stillSignedIn: Recording = {
      ...SIGNED_OUT_AFTER,
      texts: ['Dashboard'],
      behaviour: [
        { step: 0, path: '/dashboard' },
        { step: 1, path: '/dashboard' },
        { step: 2, path: '/' },
        { step: 3, path: '/dashboard' },
      ],
    };

    expect(await check(fakeRecorder({ signOut: stillSignedIn }))).toStrictEqual([
      'demo sign-out: /dashboard after the sign-out showed /dashboard, not /',
      `demo sign-out: the page after the sign-out does not show '${SIGN_IN_TEXT}'`,
    ]);
  });

  it('reports a user form whose languages call was not refused with a 403', async () => {
    const allowed: Recording = { ...USER_CREATE, requests: [] };

    expect(await check(fakeRecorder({ userCreate: allowed }))).toStrictEqual([
      'demo user create: no GET /languages answered 403',
    ]);
  });

  it('reports a chart that ends on another day than the fixed one', async () => {
    const other: Recording = { ...DEMO_DASHBOARD, chartLastDay: '2026-01-14' };

    expect(await check(fakeRecorder({ dashboard: other }))).toStrictEqual([
      `demo dashboard: the chart ends on 2026-01-14, not ${DAY}`,
    ]);
  });

  it('reports a chart with no last day as a problem of its own', async () => {
    const none: Recording = { ...DEMO_DASHBOARD, chartLastDay: undefined };

    expect(await check(fakeRecorder({ dashboard: none }))).toStrictEqual([
      `demo dashboard: the chart ends on no day, not ${DAY}`,
    ]);
  });

  it('reports a visit that throws as one problem, and the other visits still report their own', async () => {
    const problems = await check(
      fakeRecorder({
        dashboard: new Error('the page never settled'),
        userCreate: { ...USER_CREATE, requests: [] },
      }),
    );

    expect(problems).toStrictEqual([
      'demo dashboard: the page never settled',
      'demo user create: no GET /languages answered 403',
    ]);
  });

  it('closes the deadline notice when it shows, then signs out and opens the dashboard', async () => {
    const scenarios: Array<{ steps: unknown[] }> = [];
    const recorder = {
      record: (scenario: object) => {
        scenarios.push(scenario as { steps: unknown[] });
        return Promise.resolve(SIGNED_OUT_AFTER);
      },
    };

    await check(recorder);

    const signOut = scenarios.find((scenario) => scenario.steps.length > 0);
    expect(signOut?.steps).toStrictEqual([
      { action: 'click', selector: '.v-dialog--active .mdi-close', ifShown: true },
      { action: 'click', selector: 'button:has(.mdi-power)' },
      { action: 'open', value: '/dashboard' },
    ]);
  });
});
