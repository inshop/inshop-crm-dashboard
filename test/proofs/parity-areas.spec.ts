import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { runParity } from '../../parity/recording/run.mjs';
import { readMap } from '../../scripts/checks/map.mjs';
import { ROOT, withTree } from '../support/tree';

// Each area of the map has its parity parts: a target marker that names legacy, a list file of its
// rows, and one browser check that runs the area against the old system, whose paths cover its folder,
// its section and the suite's shared parts. Each area is replayed from its real marker and a list of
// pending rows of its own, with no recorder: those rows pass. The real areas' rows are judged by their checks.
// readMap is untyped JavaScript, so its result is typed here as the map names it.
const { areas } = readMap(ROOT) as { areas: string[] };
const MAP_AREAS = [
  'sign-in',
  'dictionaries',
  'clients',
  'users',
  'projects',
  'dashboard',
  'calendar',
];
const SERVICES = ['legacy-db', 'legacy-php', 'legacy-web', 'legacy-admin'];
const SHARED = [
  'parity/recording/',
  'parity/report/',
  'parity/legacy/',
  'parity/clock.mjs',
  'parity/pages.mjs',
  'parity/services.mjs',
  'parity/settings.mjs',
  'parity/snapshot.mjs',
  'parity/snapshot.sql',
  'legacy-pins.json',
  'scripts/checks/browser.mjs',
  'scripts/checks/page-routes.mjs',
  'scripts/checks/cli.mjs',
  'package.json',
  'package-lock.json',
  'src/app/',
  'src/components/',
  'src/api/',
  'src/lang/',
  'docker-compose.yml',
];

interface Check {
  name: string;
  run: string;
  browser?: boolean;
  services?: string[];
  artifacts?: string;
  paths?: string[];
}

const checks = (
  JSON.parse(readFileSync(resolve(ROOT, '.swarmloop.json'), 'utf8')) as { checks: Check[] }
).checks;

const markerOf = (area: string) => `parity/screens/${area}/target`;
const listOf = (area: string) => `docs/parity/screens/${area}.md`;
const pathsOf = (area: string) => [
  `parity/screens/${area}/`,
  listOf(area),
  `src/sections/${area}/`,
  ...SHARED,
];
const checkOf = (area: string) => checks.find((check) => check.name === `parity-${area}`);
// A list of two pending rows of the area, so the replay does not depend on the statuses of the real lists.
const pendingList = (area: string) => `| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| ${area}-first | the first row | /${area} | pending | |
| ${area}-second | the second row | /${area}/second | pending | |
`;

describe('the parity areas of the map', () => {
  it('names the seven areas of the map', () => {
    expect(areas).toStrictEqual(MAP_AREAS);
  });

  it.each(areas)('gives %s a target marker that names legacy', (area) => {
    expect(readFileSync(resolve(ROOT, markerOf(area)), 'utf8').trim()).toBe('legacy');
  });

  it.each(areas)('gives %s a list file of its rows', (area) => {
    expect(existsSync(resolve(ROOT, listOf(area)))).toBe(true);
  });

  it.each(areas)('gives %s a browser check that runs its area against the old system', (area) => {
    expect(checkOf(area)).toMatchObject({
      name: `parity-${area}`,
      run: `npm run parity -- ${area}`,
      browser: true,
      services: SERVICES,
      artifacts: `coverage/parity/${area}`,
    });
  });

  it.each(areas)(
    'covers the folder, the section and the shared parts of %s in its check',
    (area) => {
      expect(checkOf(area)?.paths).toEqual(expect.arrayContaining(pathsOf(area)));
    },
  );

  it.each(areas)('replays %s and passes pending rows', async (area) => {
    const files = {
      [markerOf(area)]: readFileSync(resolve(ROOT, markerOf(area)), 'utf8'),
      [listOf(area)]: pendingList(area),
      'legacy-pins.json': readFileSync(resolve(ROOT, 'legacy-pins.json'), 'utf8'),
    };
    await withTree(files, async (root) => {
      const problems = await runParity({
        area,
        root,
        env: {},
        open: () =>
          Promise.reject(new Error('the recorder must not open for an area with no scenarios')),
      });
      expect(problems).toStrictEqual([]);
      expect(existsSync(join(root, 'coverage', 'parity', area, 'index.html'))).toBe(true);
    });
  });
});
