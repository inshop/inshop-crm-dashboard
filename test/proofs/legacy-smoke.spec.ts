import { describe, expect, it } from 'vitest';
import { clockNow } from '../../parity/clock.mjs';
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
  pages?: Record<string, { status?: number; path?: string; apiCalls?: ApiCall[] }>;
  signInPath?: string;
}

const DAY = clockNow().toISOString().slice(0, 10);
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
      return Promise.resolve({ status: 200, path, apiCalls, ...world.pages?.[path] });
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
    const { visitor, services } = fakeWorld({ pages: { '/history': { path: '/' } } });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'history (/history): ended at /, not /history',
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

  it('refuses a snapshot that does not restore, naming legacy-db', async () => {
    const { visitor, services } = fakeWorld({ restoreFails: true });

    expect(await checkLegacySmoke({ visitor, services })).toStrictEqual([
      'restore the snapshot (legacy-db): psql exited 3',
    ]);
  });
});
