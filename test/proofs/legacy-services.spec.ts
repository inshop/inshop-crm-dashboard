import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PAGES } from '../../parity/pages.mjs';
import { jobBlock } from '../support/workflow';

// The old system is pinned in legacy-pins.json. The compose defaults, the Dockerfile fetches and
// the CI checkouts must name the pinned repositories and commits. The services are read as text,
// with no YAML package: each service is the text from its line to the next service.
const ROOT = resolve(import.meta.dirname, '../..');
const read = (path: string): string => readFileSync(resolve(ROOT, path), 'utf8');

interface Source {
  address: string;
  commit: string;
}

const pins = JSON.parse(read('legacy-pins.json')) as Record<string, Source>;
const api = pins['inshop-crm-api'];
const admin = pins['inshop-crm-admin'];

const compose = read('docker-compose.yml');
const ci = read('.github/workflows/ci.yml');
const phpDockerfile = read('parity/legacy/Dockerfile.php-fpm');
const adminDockerfile = read('parity/legacy/Dockerfile.admin');
const dbDockerfile = read('parity/legacy/Dockerfile.db');

interface Config {
  services: { use: Record<string, { code?: string; clock?: unknown }> };
  screens: {
    serve: string;
    url: string;
    schemes: string[];
    pages: { name: string; path: string; sizes: { width: number; height: number }[] }[];
  };
}
const config = JSON.parse(read('.swarmloop.json')) as Config;

// The pages of the smoke check that the screens do not picture, each with its reason. The renderer
// fails a page whose call is refused, and the old API refuses the languages list on both user forms;
// legacy-smoke still opens them and expects exactly that refusal.
const UNPICTURABLE: Record<string, string> = {
  'user-create': 'the languages call answers 403 and the renderer fails the page',
  'user-update': 'the languages call answers 403 and the renderer fails the page',
};

// The text of each service of the compose file, by its name: the keys under `services:` only.
function serviceBlocks(text: string): Map<string, string> {
  const blocks = new Map<string, string>();
  let inServices = false;
  let current: string | undefined;
  for (const line of text.split('\n')) {
    if (/^\S/.test(line)) {
      inServices = line === 'services:';
      current = undefined;
    } else if (inServices) {
      const header = /^ {2}([a-z-]+):$/.exec(line);
      if (header !== null) {
        current = header[1];
        blocks.set(current, '');
      } else if (current !== undefined) {
        blocks.set(current, `${blocks.get(current) ?? ''}\n${line}`);
      }
    }
  }
  return blocks;
}

// The lines of one key of a service, such as its healthcheck, from the key to the next key.
function keyOf(block: string, key: string): string {
  const lines = block.split('\n');
  const start = lines.indexOf(`    ${key}:`);
  if (start === -1) {
    return '';
  }
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^ {4}\S/.test(line));
  return (end === -1 ? rest : rest.slice(0, end)).join('\n');
}

// The address and commit of a `${NAME:-address#commit}` default of the compose file.
function defaultSource(name: string): Source {
  const match = new RegExp(`\\$\\{${name}:-([^}\\s]+)#([0-9a-f]{40})\\}`).exec(compose);
  return { address: match?.[1] ?? '', commit: match?.[2] ?? '' };
}

// The address and commit of the git fetch of a Dockerfile.
function fetchOf(dockerfile: string): Source {
  const match = /git fetch --depth 1 (\S+) ([0-9a-f]{40})/.exec(dockerfile);
  return { address: match?.[1] ?? '', commit: match?.[2] ?? '' };
}

// The repository and commit of each checkout of a CI job, as the pins name them.
function checkoutsOf(job: string): Source[] {
  return [...jobBlock(ci, job).matchAll(/repository: (\S+)\n\s+ref: ([0-9a-f]{40})/g)].map(
    (match) => ({ address: `https://github.com/${match[1]}.git`, commit: match[2] }),
  );
}

// The directory that a Dockerfile copies the `legacy` stage into.
function copiedTo(dockerfile: string): string {
  return /^COPY --from=legacy \. (\S+)\s*$/m.exec(dockerfile)?.[1] ?? '';
}

const services = serviceBlocks(compose);
const legacy = new Map([...services].filter(([name]) => name.startsWith('legacy-')));

describe('the pins of the old system', () => {
  it('gives the old API build the pinned repository and commit by default', () => {
    expect(defaultSource('LEGACY_SOURCE')).toStrictEqual(api);
  });

  it('gives the old admin build the pinned repository and commit by default', () => {
    expect(defaultSource('LEGACY_ADMIN_SOURCE')).toStrictEqual(admin);
  });

  it('fetches the pinned old API in Dockerfile.php-fpm', () => {
    expect(fetchOf(phpDockerfile)).toStrictEqual(api);
  });

  it('fetches the pinned old admin in Dockerfile.admin', () => {
    expect(fetchOf(adminDockerfile)).toStrictEqual(admin);
  });

  it('checks out the pinned old API and old admin in the CI legacy job', () => {
    expect(checkoutsOf('legacy')).toStrictEqual([api, admin]);
  });

  it('checks out the pinned old API and old admin in the CI legacy-again job', () => {
    expect(checkoutsOf('legacy-again')).toStrictEqual([api, admin]);
  });

  it('checks out the pinned old API and old admin in the CI parity job', () => {
    expect(checkoutsOf('parity')).toStrictEqual([api, admin]);
  });

  it('gives the admin image a `legacy` stage that the build context can replace', () => {
    expect(adminDockerfile).toMatch(/^FROM scratch AS legacy$/m);
  });
});

describe('the clock of the old admin', () => {
  it('builds the threaded libfaketime, copies it into the admin image and preloads it', () => {
    expect(adminDockerfile).toContain('make -C /src/src libfaketimeMT.so.1');
    expect(adminDockerfile).toContain(
      'COPY --from=libfaketime /src/src/libfaketimeMT.so.1 /usr/local/lib/libfaketimeMT.so.1',
    );
    expect(adminDockerfile).toMatch(/LD_PRELOAD=\/usr\/local\/lib\/libfaketimeMT\.so\.1/);
  });

  it('no longer builds, copies or preloads the single-thread libfaketime', () => {
    expect(adminDockerfile).not.toContain('libfaketime.so.1');
  });
});

describe('the clock of the database image', () => {
  it('installs the faketime package and checks that its library is linked', () => {
    expect(dbDockerfile).toContain('apt-get install -y --no-install-recommends faketime');
    expect(dbDockerfile).toContain('test -f /usr/local/lib/libfaketime.so.1');
  });

  it('preloads libfaketime, reads the timestamp file and keeps the clock running', () => {
    expect(dbDockerfile).toContain('LD_PRELOAD=/usr/local/lib/libfaketime.so.1');
    expect(dbDockerfile).toContain('FAKETIME_TIMESTAMP_FILE=/swarmloop/clock/now');
    expect(dbDockerfile).toContain('FAKETIME_NO_CACHE=1');
    expect(dbDockerfile).toContain('FAKETIME_DONT_FAKE_MONOTONIC=1');
    expect(dbDockerfile).not.toContain('FAKETIME_DONT_RESET');
  });

  it('runs the server as postgres, not through the root entrypoint that the preloaded semaphore blocks', () => {
    expect(dbDockerfile).toMatch(/^USER postgres$/m);
  });
});

describe('the legacy services of the compose file', () => {
  it('names the five legacy services', () => {
    expect([...legacy.keys()].sort()).toStrictEqual([
      'legacy-admin',
      'legacy-db',
      'legacy-mail',
      'legacy-php',
      'legacy-web',
    ]);
  });

  it.each([...legacy.keys()])('puts %s under the profile legacy', (name) => {
    expect(legacy.get(name) ?? '', name).toContain("profiles: ['legacy']");
  });

  it.each([...legacy.keys()])(
    'keeps the $ out of the healthcheck, command and environment of %s',
    (name) => {
      const block = legacy.get(name) ?? '';
      const values = ['healthcheck', 'command', 'environment'].map((key) => keyOf(block, key));
      expect(values.join('\n'), name).not.toContain('$');
    },
  );

  it('builds legacy-db from Dockerfile.db, not from a postgres image', () => {
    const block = legacy.get('legacy-db') ?? '';
    expect(block).toContain('context: parity/legacy');
    expect(block).toContain('dockerfile: Dockerfile.db');
    expect(block).not.toMatch(/^ {4}image:/m);
  });

  it('gives legacy-db the clock file read-only at /parity/clock and points libfaketime at it', () => {
    const block = legacy.get('legacy-db') ?? '';
    expect(block).toContain('./parity/legacy/clock:/parity/clock:ro');
    expect(block).toContain('FAKETIME_TIMESTAMP_FILE: /parity/clock/now');
  });

  it('keeps legacy-db off a user key, so the server runs as postgres from its first process', () => {
    expect(legacy.get('legacy-db') ?? '').not.toMatch(/^ {4}user:/m);
  });

  it('loads the snapshot and the label at the first start of legacy-db', () => {
    const block = legacy.get('legacy-db') ?? '';
    expect(block).toContain('./parity/snapshot.sql:/docker-entrypoint-initdb.d/10-snapshot.sql:ro');
    expect(block).toContain(
      './parity/legacy/label.sql:/docker-entrypoint-initdb.d/20-label.sql:ro',
    );
  });
});

describe('the services and screens of .swarmloop.json', () => {
  it('declares the same legacy services as the compose file, with no clock', () => {
    expect(Object.keys(config.services.use).sort()).toStrictEqual([...legacy.keys()].sort());
    for (const [name, use] of Object.entries(config.services.use)) {
      expect(use, name).not.toHaveProperty('clock');
    }
  });

  it('copies the code of each service that has one from its Dockerfile', () => {
    expect(config.services.use['legacy-php'].code ?? '').toBe(copiedTo(phpDockerfile));
    expect(config.services.use['legacy-admin'].code ?? '').toBe(copiedTo(adminDockerfile));
  });

  it('serves the screens from the sign-in front, started by the serve command', () => {
    expect(config.screens.serve).toBe('node parity/legacy/front.mjs');
    expect(config.screens.url).toBe('http://localhost:3100');
    expect(config.services.use).not.toHaveProperty('legacy-front');
  });

  it('declares the two viewports on every page and the light scheme', () => {
    for (const page of config.screens.pages) {
      expect(page.sizes, page.name).toStrictEqual([
        { width: 1440, height: 900 },
        { width: 390, height: 844 },
      ]);
    }
    expect(config.screens.schemes).toStrictEqual(['light']);
  });

  it('names the same pages as the smoke check, by name and path, except the named unpicturable ones', () => {
    // Every page of the smoke check is a screen, except the named pages that cannot be pictured. A
    // page missing from the screens, or a named page still in them, is a difference here.
    const pictured = PAGES.filter((page) => !(page.name in UNPICTURABLE));
    expect(
      config.screens.pages.map((page) => ({ name: page.name, path: page.path })),
    ).toStrictEqual(pictured.map((page) => ({ name: page.name, path: page.path })));
  });

  it('gives a reason for each page that cannot be pictured, and names only smoke check pages', () => {
    for (const [name, reason] of Object.entries(UNPICTURABLE)) {
      expect(
        PAGES.some((page) => page.name === name),
        name,
      ).toBe(true);
      expect(reason, name).not.toBe('');
    }
  });

  it('names each page with a lowercase slug, as the screens format requires', () => {
    for (const page of config.screens.pages) {
      expect(page.name, page.path).toMatch(/^[a-z0-9-]+$/);
    }
  });
});
