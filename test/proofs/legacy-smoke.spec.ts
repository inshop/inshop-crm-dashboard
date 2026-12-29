import { describe, expect, it } from 'vitest';
import { clockNow } from '../../parity/clock.mjs';
import { SESSION_COOKIES } from '../../parity/legacy/front.mjs';
import { PAGES } from '../../parity/pages.mjs';
import { checkLegacySmoke } from '../../scripts/checks/legacy-smoke.mjs';

// The smoke check judges what a visitor and the service calls report. The cases give it fakes:
// a visitor whose pages answer as the case says, and services that report the fixed day.
type Options = Parameters<typeof checkLegacySmoke>[0];

interface ApiCall {
  method: string;
  path: string;
  status: number;
}

interface World {
  restoreFails?: boolean;
  days?: Record<string, string>;
  pages?: Record<
    string,
    {
      status?: number;
      path?: string;
      apiCalls?: ApiCall[];
      documents?: Navigation[];
      sessionCookies?: string[];
    }
  >;
  signInPath?: string;
}

interface Navigation {
  path: string;
  status: number;
  date?: string;
  claims?: { iat: number; exp: number };
}

const DAY = clockNow().toISOString().slice(0, 10);
const ADMIN_DATE = 'Thu, 15 Jan 2026 12:02:32 GMT';
const TOKEN_CLAIMS = { iat: 1768478400, exp: 1768507200 };
// The Date header the admin sends on a day, as its HTTP date.
const dateOn = (day: string): string => new Date(`${day}T12:00:00Z`).toUTCString();
const USER_FORMS = ['/user/create', '/user/1/update'];
// The languages list that the user forms load: the demo user cannot read it, so the old API refuses it.
const LANGUAGES_REFUSAL: ApiCall = { method: 'GET', path: '/api/proxy/languages', status: 403 };

// Returns the visitor and the services of a world, and what the visitor was asked to do.
function fakeWorld(world: World = {}) {
  const visits: string[] = [];
  const clocks: Date[] = [];
  const visitor: Options['visitor'] = {
    setClock: (time) => {
      clocks.push(time);
      return Promise.resolve();
    },
    open: (path) => {
      visits.push(path);
      const apiCalls = USER_FORMS.includes(path) ? [LANGUAGES_REFUSAL] : [];
      const sessionCookies = [...SESSION_COOKIES];
      const documents = [{ path, status: 200, date: dateOn(DAY) }];
      return Promise.resolve({
        status: 200,
        path,
        apiCalls,
        documents,
        sessionCookies,
        ...world.pages?.[path],
      });
    },
    signIn: () => Promise.resolve({ path: world.signInPath ?? '/dashboard', apiCalls: [] }),
  };
  const services: Options['services'] = {
    restoreSnapshot: () =>
      world.restoreFails ? Promise.reject(new Error('psql exited 3')) : Promise.resolve(),
    runIn: (service) => Promise.resolve({ stdout: world.days?.[service] ?? DAY, exitCode: 0 }),
  };
  return { visitor, services, visits, clocks };
}

describe('the legacy smoke check', () => {
  it('passes when every page answers and the services report the fixed day', async () => {
    const { visitor, services, visits, clocks } = fakeWorld();

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([]);
    expect(visits).toHaveLength(PAGES.length);
    expect(clocks).toStrictEqual([clockNow()]);
  });

  it('refuses a page that answers 404, naming it', async () => {
    const { visitor, services } = fakeWorld({ pages: { '/calendar': { status: 404 } } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'calendar (/calendar): answered 404, not 200',
    ]);
  });

  it('refuses a page that ends on the sign-in page, naming it', async () => {
    const documents = [
      { path: '/history', status: 302, date: ADMIN_DATE, claims: TOKEN_CLAIMS },
      { path: '/', status: 200 },
    ];
    const { visitor, services } = fakeWorld({
      pages: { '/history': { path: '/', sessionCookies: [], documents } },
    });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'history (/history): ended at /, not /history; session cookies present: none; missing: t, rt, roles; document requests: /history 302 (Date Thu, 15 Jan 2026 12:02:32 GMT; token iat 1768478400 exp 1768507200), / 200 (Date none; token none); API calls: no API call',
    ]);
  });

  it('names the session cookies and the API calls with their status of a page that ends elsewhere', async () => {
    const apiCalls = [{ method: 'GET', path: '/api/proxy/task', status: 200 }];
    const documents = [{ path: '/history', status: 200, date: ADMIN_DATE, claims: TOKEN_CLAIMS }];
    const pages = { '/history': { path: '/', sessionCookies: ['t'], apiCalls, documents } };
    const { visitor, services } = fakeWorld({ pages });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'history (/history): ended at /, not /history; session cookies present: t; missing: rt, roles; document requests: /history 200 (Date Thu, 15 Jan 2026 12:02:32 GMT; token iat 1768478400 exp 1768507200); API calls: GET /api/proxy/task 200',
    ]);
  });

  it('refuses a page whose API call fails, naming it', async () => {
    const apiCalls = [{ method: 'GET', path: '/api/proxy/task', status: 500 }];
    const { visitor, services } = fakeWorld({ pages: { '/task': { apiCalls } } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'task-list (/task): an API call answered 500: GET /api/proxy/task',
    ]);
  });

  it('refuses a user form whose expected refusal (403) is not made, naming it', async () => {
    const { visitor, services } = fakeWorld({ pages: { '/user/create': { apiCalls: [] } } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'user-create (/user/create): the expected API refusal (GET /api/proxy/languages, 403) was not made',
    ]);
  });

  it('refuses a user form that answers its expected call with another status, naming the call', async () => {
    const apiCalls = [{ method: 'GET', path: '/api/proxy/languages', status: 500 }];
    const { visitor, services } = fakeWorld({ pages: { '/user/1/update': { apiCalls } } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'user-update (/user/1/update): the expected API refusal (GET /api/proxy/languages, 403) was not made',
      'user-update (/user/1/update): an API call answered 500: GET /api/proxy/languages',
    ]);
  });

  it('refuses a user form with a refused call beside the expected one, naming both', async () => {
    const apiCalls = [LANGUAGES_REFUSAL, { method: 'POST', path: '/api/proxy/user', status: 422 }];
    const { visitor, services } = fakeWorld({ pages: { '/user/create': { apiCalls } } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'user-create (/user/create): an API call answered 403: GET /api/proxy/languages',
      'user-create (/user/create): an API call answered 422: POST /api/proxy/user',
    ]);
  });

  it('refuses a user form whose only refusal is another 403, naming the call', async () => {
    const apiCalls = [{ method: 'GET', path: '/api/proxy/groups', status: 403 }];
    const { visitor, services } = fakeWorld({ pages: { '/user/create': { apiCalls } } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'user-create (/user/create): the expected API refusal (GET /api/proxy/languages, 403) was not made',
      'user-create (/user/create): an API call answered 403: GET /api/proxy/groups',
    ]);
  });

  it('refuses a 403 on a page that expects none, naming the call', async () => {
    const apiCalls = [{ method: 'GET', path: '/api/proxy/task', status: 403 }];
    const { visitor, services } = fakeWorld({ pages: { '/task': { apiCalls } } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'task-list (/task): an API call answered 403: GET /api/proxy/task',
    ]);
  });

  it('refuses a sign-in page that serves another day, with that one problem, and opens no page after it', async () => {
    const pages = { '/': { documents: [{ path: '/', status: 200, date: dateOn('2026-01-14') }] } };
    const world = fakeWorld({ pages });

    expect(
      await checkLegacySmoke({ visitor: world.visitor, services: world.services }),
    ).toStrictEqual([`legacy-admin serves the day 2026-01-14, not ${DAY}`]);
    expect(world.visits).toStrictEqual(['/']);
  });

  it('refuses a day that turns wrong by the last page with that one problem, though earlier pages ended at /', async () => {
    const last = PAGES[PAGES.length - 1].path;
    const documents = [{ path: last, status: 200, date: dateOn('2026-01-14') }];
    const pages = {
      '/history': { path: '/', sessionCookies: [], documents: [{ path: '/', status: 200 }] },
      [last]: { documents },
    };
    const { visitor, services } = fakeWorld({ pages });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      `legacy-admin serves the day 2026-01-14, not ${DAY}`,
    ]);
  });

  it('refuses an answer with no readable Date header, with that one problem, and opens no page after it', async () => {
    const pages = { '/': { documents: [{ path: '/', status: 200 }] } };
    const world = fakeWorld({ pages });

    expect(
      await checkLegacySmoke({ visitor: world.visitor, services: world.services }),
    ).toStrictEqual(['legacy-admin sends no readable Date header: the day is not checked']);
    expect(world.visits).toStrictEqual(['/']);
  });

  it('refuses a failed sign-in and opens no page after it', async () => {
    const world = fakeWorld({ signInPath: '/' });

    expect(
      await checkLegacySmoke({ visitor: world.visitor, services: world.services }),
    ).toStrictEqual(['sign in as demo: the page stayed at /, not /dashboard']);
    expect(world.visits).toStrictEqual(['/']);
  });

  it('refuses a service that reports another day, naming it', async () => {
    const { visitor, services } = fakeWorld({ days: { 'legacy-php': '2026-01-14' } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      `legacy-php: the day is 2026-01-14, not ${DAY}`,
    ]);
  });

  it('refuses a legacy-db that reports another day, naming it', async () => {
    const { visitor, services } = fakeWorld({ days: { 'legacy-db': '2026-01-14' } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      `legacy-db: the day is 2026-01-14, not ${DAY}`,
    ]);
  });

  it('refuses a snapshot that does not restore, naming legacy-db', async () => {
    const { visitor, services } = fakeWorld({ restoreFails: true });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'restore the snapshot (legacy-db): psql exited 3',
    ]);
  });
});
