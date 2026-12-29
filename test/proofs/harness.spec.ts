import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { clockNow } from '../../parity/clock.mjs';
import { PAGES } from '../../parity/pages.mjs';
import {
  baseUrl,
  browserPath,
  newCommit,
  recordingUrl,
  servicesUrl,
  targetOf,
} from '../../parity/settings.mjs';
import { restoreSnapshot } from '../../parity/snapshot.mjs';
import { type Fake, startFake } from '../support/legacy';

// The harness reads its settings from the environment it is given, and reaches the services only
// through the services call. A fake answers that call, so the restore is proven with no service.
const ROOT = resolve(import.meta.dirname, '../..');
const SNAPSHOT = resolve(ROOT, 'parity/snapshot.sql');
const LABEL = resolve(ROOT, 'parity/legacy/label.sql');
const SERVICES = 'SWARMLOOP_SERVICES_URL';

interface Request {
  service: string;
  args: string[];
  input?: string;
}

let saved: string | undefined;
let fakes: Fake[] = [];

beforeEach(() => {
  saved = process.env[SERVICES];
});

afterEach(async () => {
  await Promise.all(fakes.map((fake) => fake.close()));
  fakes = [];
  if (saved === undefined) {
    delete process.env.SWARMLOOP_SERVICES_URL;
  } else {
    process.env[SERVICES] = saved;
  }
});

async function serve(handler: Parameters<typeof startFake>[0]): Promise<Fake> {
  const fake = await startFake(handler);
  fakes.push(fake);
  return fake;
}

describe('the target and address setting', () => {
  it('takes the legacy target and the old admin at its published port by default', () => {
    expect(targetOf({})).toBe('legacy');
    expect(baseUrl({})).toBe('http://127.0.0.1:8081');
  });

  it('takes the address of the run for the legacy target', () => {
    expect(baseUrl({ SWARMLOOP_APP_URL: 'http://legacy-admin:3000' })).toBe(
      'http://legacy-admin:3000',
    );
  });

  it('takes PARITY_URL over the address of the run', () => {
    const env = { PARITY_URL: 'http://127.0.0.1:1234', SWARMLOOP_APP_URL: 'http://legacy-admin' };
    expect(baseUrl(env)).toBe('http://127.0.0.1:1234');
  });

  it('refuses any other target', () => {
    expect(() => targetOf({ PARITY_TARGET: 'staging' })).toThrow(
      'PARITY_TARGET must be legacy or new',
    );
    expect(() => baseUrl({ PARITY_TARGET: 'staging' })).toThrow(
      'PARITY_TARGET must be legacy or new',
    );
  });

  it('refuses the new target without PARITY_URL, even with the address of the run', () => {
    expect(() => baseUrl({ PARITY_TARGET: 'new', SWARMLOOP_APP_URL: 'http://x' })).toThrow(
      'needs PARITY_URL',
    );
  });

  it('reaches the new target at PARITY_URL', () => {
    const env = { PARITY_TARGET: 'new', PARITY_URL: 'http://127.0.0.1:3000' };
    expect(targetOf(env)).toBe('new');
    expect(baseUrl(env)).toBe('http://127.0.0.1:3000');
  });

  it('has no services call in CI, and takes the call of a run from its variable', () => {
    expect(servicesUrl({})).toBeUndefined();
    expect(servicesUrl({ SWARMLOOP_SERVICES_URL: 'http://services' })).toBe('http://services');
  });
});

describe('the recording address, the target marker and the report settings', () => {
  const FRONT = 'http://front:3100';

  it('never gives the sign-in front to a recording, in a run, in CI or with LEGACY_ADMIN_URL', () => {
    expect(recordingUrl({ SWARMLOOP_APP_URL: FRONT, SWARMLOOP_SERVICES_URL: 'http://s' })).toBe(
      'http://front:3101',
    );
    expect(recordingUrl({ SWARMLOOP_APP_URL: FRONT })).toBe('http://front:3101');
    expect(recordingUrl({ SWARMLOOP_APP_URL: FRONT, LEGACY_ADMIN_URL: 'http://admin.test' })).toBe(
      'http://admin.test',
    );
  });

  it('gives the published admin to a recording outside a run, where no app is served', () => {
    expect(recordingUrl({})).toBe('http://127.0.0.1:8081');
    expect(recordingUrl({ SWARMLOOP_SERVICES_URL: 'http://s' })).toBe('http://legacy-admin:3000');
  });

  it('gives the forwarding listener on the app host, with the path of the app dropped', () => {
    expect(recordingUrl({ SWARMLOOP_APP_URL: 'http://app.test:3100/' })).toBe(
      'http://app.test:3101',
    );
  });

  it('takes PARITY_URL over every other address', () => {
    expect(recordingUrl({ PARITY_URL: 'http://x:1', SWARMLOOP_APP_URL: FRONT })).toBe('http://x:1');
  });

  it('refuses a recording on the new target without PARITY_URL', () => {
    expect(() => recordingUrl({ PARITY_TARGET: 'new', SWARMLOOP_APP_URL: FRONT })).toThrow(
      'needs PARITY_URL',
    );
  });

  it('takes PARITY_TARGET over the target marker of an area', () => {
    expect(targetOf({ PARITY_TARGET: 'new' }, 'legacy')).toBe('new');
    expect(targetOf({}, 'new')).toBe('new');
    expect(targetOf({}, undefined)).toBe('legacy');
  });

  it('names the new commit as unknown when the run gives none', () => {
    expect(newCommit({})).toBe('unknown');
    expect(newCommit({ PARITY_COMMIT: 'abc1234' })).toBe('abc1234');
  });
});

describe('the browser setting of a run with no renderer', () => {
  it('takes no browser path in CI, so Playwright launches its own Chromium', () => {
    expect(browserPath({})).toBeUndefined();
  });

  it('takes the browser the run image names in PARITY_BROWSER', () => {
    expect(browserPath({ PARITY_BROWSER: '/usr/bin/chromium' })).toBe('/usr/bin/chromium');
  });
});

describe('clockNow', () => {
  it('returns the fixed time of the clock file', () => {
    expect(clockNow().toISOString()).toBe('2026-01-15T12:00:00.000Z');
  });
});

describe('the pages', () => {
  it('lists 60 pages with unique names, the sign-in page first', () => {
    const names = PAGES.map((page) => page.name);
    expect(names).toHaveLength(60);
    expect(new Set(names).size).toBe(60);
    expect(PAGES[0]).toStrictEqual({ name: 'sign-in', path: '/' });
  });
});

describe('restoreSnapshot', () => {
  it('drops and creates the database, then sends the snapshot and then the label', async () => {
    const fake = await serve(() => ({
      body: { stdout: '', stderr: '', exitCode: 0, timedOut: false },
    }));
    process.env[SERVICES] = fake.url;

    await restoreSnapshot();

    const requests = fake.exchanges.map((exchange) => exchange.body as Request);
    expect(requests).toHaveLength(4);
    expect(requests.every((request) => request.service === 'legacy-db')).toBe(true);
    expect(requests[0].args).toStrictEqual([
      'dropdb',
      '--force',
      '--if-exists',
      '-U',
      'api',
      'api',
    ]);
    expect(requests[1].args).toStrictEqual(['createdb', '-U', 'api', 'api']);
    expect(requests[2].input).toBe(readFileSync(SNAPSHOT, 'utf8'));
    expect(requests[3].input).toBe(readFileSync(LABEL, 'utf8'));
  });

  it('fails with the error output of a command that exits non-zero', async () => {
    const fake = await serve((exchange) => {
      const { args } = exchange.body as Request;
      const failing = args[0] === 'psql';
      return {
        body: {
          stdout: '',
          stderr: failing ? 'boom' : '',
          exitCode: failing ? 3 : 0,
          timedOut: false,
        },
      };
    });
    process.env[SERVICES] = fake.url;

    await expect(restoreSnapshot()).rejects.toThrow('psql exited 3: boom');
  });
});
