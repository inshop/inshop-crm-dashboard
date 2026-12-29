import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, readFile, readdir, rm, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { settle, trackRequests, watchApi } from '../../scripts/checks/browser.mjs';
import { runParity } from '../../parity/recording/run.mjs';
import { loadArea } from '../../parity/recording/scenarios.mjs';
import { emptyFolder, writeRecord } from '../../parity/recording/store.mjs';
import { DEMO } from '../../parity/settings.mjs';
import { type Fake, startFake } from '../support/legacy';
import { png, record } from '../support/parity-fixtures';
import { ROOT, runNode, withTree } from '../support/tree';

// The parity run is judged on small trees with a fake recorder and the services of a fake: no old
// system and no browser runs. The recorder is given in, as the run gives it its browser.
type Open = NonNullable<Parameters<typeof runParity>[0]['open']>;

const LIST = `| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| clients-list | the list shows the clients | /clients | covered | |
| clients-edit | the edit form saves | /clients/edit | covered | |
`;
const SCENARIOS = `export default [
  { id: 'clients-list', path: '/clients', steps: [] },
  {
    id: 'clients-edit',
    user: { login: 'demo', password: 'demo' },
    path: '/clients/edit',
    steps: [{ action: 'fill', selector: 'input[name="name"]', value: 'Acme' }],
  },
];
`;
const PINS = JSON.stringify({ 'inshop-crm-admin': { address: 'x', commit: 'bc13544' } });

// The tree of the clients area: its list, its scenarios and the legacy pins.
function clientsTree(): Record<string, string> {
  return {
    'docs/parity/screens/clients.md': LIST,
    'parity/screens/clients/scenarios.mjs': SCENARIOS,
    'legacy-pins.json': PINS,
  };
}

// A fake recorder: each scenario gets a screenshot and the texts the case gives its path. It keeps
// each open, each scenario it was asked for, and how many recorders it closed.
function fakeRecorder(texts: (path: string) => string[] = () => ['Clients']) {
  const world = {
    opened: [] as Array<{ origin: string; apiPrefix: string }>,
    seen: [] as Array<{ path: string; user: unknown; width: number }>,
    closed: 0,
  };
  const open: Open = (origin, _cdpUrl, apiPrefix) => {
    world.opened.push({ origin, apiPrefix });
    return Promise.resolve({
      recorder: {
        record: (scenario) => {
          world.seen.push({ path: scenario.path, user: scenario.user, width: scenario.width });
          return Promise.resolve({
            screenshot: png(4, 4, () => 7),
            title: 'Clients - Admin',
            texts: texts(scenario.path),
            requests: [{ method: 'GET', path: '/api/clients', status: 200 }],
            behaviour: [{ step: 0, path: scenario.path }],
          });
        },
      },
      close: () => {
        world.closed += 1;
        return Promise.resolve();
      },
    });
  };
  return { open, world };
}

// The rows of the report page that it flags as problems.
function flagged(html: string): string[] {
  return [...html.matchAll(/<details id="([^"]+)"[^>]*data-problem="true"/g)].map(
    (match) => match.at(1) ?? '',
  );
}

let savedServices: string | undefined;
let services: Fake;

// The services call of a run is a fake that answers every restore with success.
beforeEach(async () => {
  savedServices = process.env.SWARMLOOP_SERVICES_URL;
  services = await startFake(() => ({
    body: { stdout: '', stderr: '', exitCode: 0, timedOut: false },
  }));
  process.env.SWARMLOOP_SERVICES_URL = services.url;
});

afterEach(async () => {
  await services.close();
  if (savedServices === undefined) {
    delete process.env.SWARMLOOP_SERVICES_URL;
  } else {
    process.env.SWARMLOOP_SERVICES_URL = savedServices;
  }
});

describe('the watched API calls of a recording', () => {
  // A fake page whose response listener is kept, so a case can send it responses.
  function fakePage() {
    const frame = {};
    const listeners: Array<(response: unknown) => void> = [];
    const page = {
      mainFrame: () => frame,
      on: (_event: string, listener: (response: unknown) => void) => {
        listeners.push(listener);
      },
      off: () => undefined,
    };
    const send = (response: unknown) => {
      listeners.forEach((listener) => {
        listener(response);
      });
    };
    return { frame, page, send };
  }

  function apiResponse(frame: object, url: string, method: string, postData: string | null) {
    return {
      url: () => url,
      status: () => 200,
      headers: () => ({}),
      request: () => ({
        method: () => method,
        postData: () => postData,
        isNavigationRequest: () => false,
        allHeaders: () => Promise.resolve({}),
      }),
      frame: () => frame,
    };
  }

  it('keeps the API path without its prefix, with its query and its body when it has one', () => {
    const { frame, page, send } = fakePage();
    const api = watchApi(page, { prefix: '/api', payload: true });
    send(apiResponse(frame, 'http://admin/api/clients?page=2', 'POST', '{"name":"Acme"}'));
    send(apiResponse(frame, 'http://admin/api/groups', 'GET', null));
    send(apiResponse(frame, 'http://admin/api/login', 'POST', 'plain text'));

    expect(api.calls()).toStrictEqual([
      { method: 'POST', path: '/clients?page=2', body: { name: 'Acme' }, status: 200 },
      { method: 'GET', path: '/groups', status: 200 },
      { method: 'POST', path: '/login', body: 'plain text', status: 200 },
    ]);
  });

  it('keeps the default output: the path alone, with no query and no body', () => {
    const { frame, page, send } = fakePage();
    const api = watchApi(page);
    send(apiResponse(frame, 'http://admin/api/proxy/clients?page=2', 'POST', '{"name":"Acme"}'));

    expect(api.calls()).toStrictEqual([
      { method: 'POST', path: '/api/proxy/clients', status: 200 },
    ]);
  });
});

describe('the store and the scenarios of an area', () => {
  it('writes a login body with its password as a placeholder', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'parity-store-'));
    try {
      const login = record('login', 1440, {
        requests: [
          { method: 'POST', path: '/api/login', body: { password: 'hunter2' }, status: 200 },
        ],
      });
      writeRecord(
        dir,
        login,
        png(2, 2, () => 1),
      );
      const written = await readFile(join(dir, 'login.1440.json'), 'utf8');
      const stored = JSON.parse(written) as { requests: Array<{ body: unknown }> };
      expect(stored.requests[0].body).toStrictEqual({ password: '<password:1>' });
      expect(written).not.toContain('hunter2');
      expect(existsSync(join(dir, 'login.1440.png'))).toBe(true);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('gives no scenarios and no marker for an area with no files', async () => {
    const loaded = await withTree({}, (root) => loadArea(root, 'clients'));
    expect(loaded).toStrictEqual({ marker: undefined, scenarios: [] });
  });

  it('empties a folder before its records are written', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'parity-empty-'));
    try {
      writeRecord(
        dir,
        record('old', 1440),
        png(2, 2, () => 1),
      );
      emptyFolder(dir);
      expect(await readdir(dir)).toStrictEqual([]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe('the parity run of an area', () => {
  it('records the scenarios, then replays them green at both widths on legacy', async () => {
    await withTree(clientsTree(), async (root) => {
      const { open, world } = fakeRecorder();
      const env = {};

      expect(await runParity({ area: 'clients', record: true, root, env, open })).toStrictEqual([]);
      expect(await runParity({ area: 'clients', root, env, open })).toStrictEqual([]);

      expect(world.closed).toBe(2);
      expect(
        readFileSync(join(root, 'coverage', 'parity', 'clients', 'index.html'), 'utf8'),
      ).toContain('clients-list');
      // Each scenario at each width writes a record and its screenshot: two scenarios, two widths.
      expect(await readdir(join(root, 'coverage', 'parity', 'clients', 'records'))).toHaveLength(8);
      expect(await readdir(join(root, 'parity/screens/clients/records'))).toHaveLength(8);
    });
  });

  it('restores the old data before each scenario and each width', async () => {
    await withTree(clientsTree(), async (root) => {
      const { open } = fakeRecorder();
      await runParity({ area: 'clients', record: true, root, env: {}, open });
      // Four restores of four calls each: two scenarios at two widths.
      expect(services.exchanges).toHaveLength(16);
    });
  });

  it('signs in as the scenario user, and records a signed-out scenario with none', async () => {
    await withTree(clientsTree(), async (root) => {
      const { open, world } = fakeRecorder();
      await runParity({ area: 'clients', record: true, root, env: {}, open });
      expect(world.seen.find((seen) => seen.path === '/clients/edit')?.user).toStrictEqual(DEMO);
      expect(world.seen.find((seen) => seen.path === '/clients')?.user).toBeUndefined();
    });
  });

  it('replays on the new target at PARITY_URL with the /api prefix', async () => {
    await withTree(clientsTree(), async (root) => {
      const { open, world } = fakeRecorder();
      await runParity({ area: 'clients', record: true, root, env: {}, open });

      const env = { PARITY_TARGET: 'new', PARITY_URL: 'http://new.test:3000' };
      expect(await runParity({ area: 'clients', root, env, open })).toStrictEqual([]);
      expect(world.opened.at(-1)).toStrictEqual({
        origin: 'http://new.test:3000',
        apiPrefix: '/api',
      });
    });
  });

  it('turns red with the report page when a replayed text changes', async () => {
    await withTree(clientsTree(), async (root) => {
      const env = {};
      await runParity({ area: 'clients', record: true, root, env: {}, open: fakeRecorder().open });

      const changed = fakeRecorder((path) => (path === '/clients' ? ['Changed'] : ['Clients']));
      const problems = await runParity({ area: 'clients', root, env, open: changed.open });

      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain(join(root, 'coverage', 'parity', 'clients', 'index.html'));
      expect(
        flagged(readFileSync(join(root, 'coverage', 'parity', 'clients', 'index.html'), 'utf8')),
      ).toStrictEqual(['clients-list']);
    });
  });

  it('turns red with the report page when a legacy record is deleted', async () => {
    await withTree(clientsTree(), async (root) => {
      const env = {};
      const { open } = fakeRecorder();
      await runParity({ area: 'clients', record: true, root, env: {}, open });
      await unlink(join(root, 'parity/screens/clients/records/clients-edit.390.json'));

      const problems = await runParity({ area: 'clients', root, env, open });

      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain(join(root, 'coverage', 'parity', 'clients', 'index.html'));
      expect(
        flagged(readFileSync(join(root, 'coverage', 'parity', 'clients', 'index.html'), 'utf8')),
      ).toStrictEqual(['clients-edit']);
    });
  });

  it('refuses to record on the new target, and writes nothing', async () => {
    await withTree(clientsTree(), async (root) => {
      const { open, world } = fakeRecorder();
      const env = { PARITY_TARGET: 'new', PARITY_URL: 'http://new.test:3000' };

      const problems = await runParity({ area: 'clients', record: true, root, env, open });

      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain('refused');
      expect(world.opened).toHaveLength(0);
      expect(existsSync(join(root, 'parity/screens/clients/records'))).toBe(false);
    });
  });

  it('never opens a recorder for an area with no scenarios', async () => {
    await withTree(
      {
        'docs/parity/screens/users.md': `| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| users-list | the list shows the users | /users | pending | |
`,
        'legacy-pins.json': PINS,
      },
      async (root) => {
        const { open, world } = fakeRecorder();
        const env = {};

        expect(await runParity({ area: 'users', root, env, open })).toStrictEqual([]);
        expect(world.opened).toHaveLength(0);
        expect(existsSync(join(root, 'coverage', 'parity', 'users', 'index.html'))).toBe(true);
      },
    );
  });

  it('refuses an area name that leaves the screens folder, and touches no folder', async () => {
    await withTree(clientsTree(), async (root) => {
      const { open, world } = fakeRecorder();
      const env = {};
      const escaping = '../../escape';

      const recorded = await runParity({ area: escaping, record: true, root, env, open });
      const replayed = await runParity({ area: escaping, root, env, open });

      expect(recorded).toHaveLength(1);
      expect(recorded[0]).toContain('no such area');
      expect(replayed).toHaveLength(1);
      expect(world.opened).toHaveLength(0);
      expect(existsSync(join(root, 'escape'))).toBe(false);
      expect(existsSync(join(root, 'coverage'))).toBe(false);
    });
  });
});

describe('the settle of a recorded step', () => {
  // A fake page: the case's script runs in each quiet window and emits the page's request events.
  function fakeSettlingPage(
    script: (window: number, emit: (event: string, request: object) => void) => void,
  ) {
    const listeners = new Map<string, Array<(request: object) => void>>();
    let windows = 0;
    const emit = (event: string, request: object) => {
      listeners.get(event)?.forEach((listener) => {
        listener(request);
      });
    };
    const page = {
      on: (event: string, listener: (request: object) => void) => {
        listeners.set(event, [...(listeners.get(event) ?? []), listener]);
      },
      waitForTimeout: () => {
        windows += 1;
        script(windows, emit);
        return Promise.resolve();
      },
    };
    return { page, windows: () => windows };
  }

  it('waits for a request that an action starts, until it has finished', async () => {
    const request = {};
    const fake = fakeSettlingPage((window, emit) => {
      if (window === 1) {
        emit('request', request);
      }
      if (window === 3) {
        emit('requestfinished', request);
      }
    });
    const tracker = trackRequests(fake.page);

    await settle(fake.page, tracker);

    expect(fake.windows()).toBe(3);
    expect(tracker.inFlight()).toBe(0);
    expect(tracker.started()).toBe(1);
  });

  it('gives up with a failure when a request never finishes, rather than hanging', async () => {
    const fake = fakeSettlingPage((window, emit) => {
      if (window === 1) {
        emit('request', {});
      }
    });
    const tracker = trackRequests(fake.page);

    await expect(settle(fake.page, tracker)).rejects.toThrow('still had requests in flight');
    expect(fake.windows()).toBe(30);
  });
});

describe('the parity command', () => {
  it('exits non-zero with a parity line when no area is given', async () => {
    const result = await runNode(join(ROOT, 'parity/recording/run.mjs'), [], ROOT);
    expect(result.code).not.toBe(0);
    expect(result.output).toContain('parity: no area given');
  });
});
