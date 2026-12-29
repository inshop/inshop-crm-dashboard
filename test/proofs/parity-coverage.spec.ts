import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PAGES } from '../../parity/pages.mjs';
import { judgeArea } from '../../parity/report/compare.mjs';
import { parseList } from '../../parity/report/coverage.mjs';
import { readFolder } from '../../parity/report/write.mjs';
import { record } from '../support/parity-fixtures';
import { ROOT, withTree } from '../support/tree';

// The coverage list: docs/PARITY.md links one area file per area, and each area file holds the rows
// of the old admin's behaviour. The standing rule: a covered or named difference row has a legacy record
// at 1440 and 390, and a row of any other status needs none. The rule is the report's own judgement,
// so the proof reads it from there.

const AREAS = ['sign-in', 'dictionaries', 'clients', 'users', 'projects', 'dashboard', 'calendar'];

async function readAreaFile(area: string, root = ROOT): Promise<string> {
  const path = resolve(root, 'docs/parity/screens', `${area}.md`);
  try {
    return await readFile(path, 'utf8');
  } catch {
    throw new Error(`${area}: ${path} is missing`);
  }
}

async function readAll(): Promise<{ area: string; text: string }[]> {
  return Promise.all(AREAS.map(async (area) => ({ area, text: await readAreaFile(area) })));
}

// The problems of the standing rule in the areas of a tree: each row with no legacy record at a width.
async function missingLegacyRecords(root: string, areas: string[]): Promise<string[]> {
  const found = await Promise.all(
    areas.map(async (area) => {
      const text = await readAreaFile(area, root);
      const legacy = readFolder(resolve(root, 'parity/screens', area, 'records')).records;
      const { rows } = judgeArea(parseList(area, text), legacy, new Map());
      return rows.flatMap((row) =>
        row.problems
          .filter((problem) => problem.startsWith('no legacy record at'))
          .map((problem) => `${area}:${row.id} ${problem}`),
      );
    }),
  );
  return found.flat();
}

const ROWS = `| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| clients-missing | a covered row with no record | /clients | covered | |
| clients-both | a covered row with both records | /clients/both | covered | |
| clients-named | a named difference with its 1440 record only | /clients/named | named difference | R7 security: refused |
| clients-pending | a pending row with no record | /clients/pending | pending | |
| clients-absent | an absent row with no record | /clients/absent | absent | the legacy has no export |
`;

function recordFile(id: string, width: number): string {
  return JSON.stringify(record(id, width));
}

describe('the coverage list', () => {
  it('links every area file from docs/PARITY.md', async () => {
    const index = await readFile(resolve(ROOT, 'docs/PARITY.md'), 'utf8');
    const missing = AREAS.filter((area) => !index.includes(`](parity/screens/${area}.md)`));
    expect(missing).toEqual([]);
  });

  it('parses every area file with no errors', async () => {
    for (const { area, text } of await readAll()) {
      expect(parseList(area, text).errors, area).toEqual([]);
    }
  });

  it('has ids that are unique across all area files', async () => {
    const ids = (await readAll()).flatMap(({ area, text }) =>
      parseList(area, text).rows.map((row) => ({ area, id: row.id })),
    );
    const seen = new Set<string>();
    const duplicates: string[] = [];
    for (const { area, id } of ids) {
      if (seen.has(id)) {
        duplicates.push(`${area}:${id}`);
      }
      seen.add(id);
    }
    expect(duplicates).toEqual([]);
  });

  it('the real lists have their records', async () => {
    expect(await missingLegacyRecords(ROOT, AREAS)).toStrictEqual([]);
  });

  it('refuses a covered row with no record', async () => {
    const files = {
      'docs/parity/screens/clients.md': ROWS,
      'parity/screens/clients/records/clients-both.1440.json': recordFile('clients-both', 1440),
      'parity/screens/clients/records/clients-both.390.json': recordFile('clients-both', 390),
      'parity/screens/clients/records/clients-named.1440.json': recordFile('clients-named', 1440),
    };
    await withTree(files, async (root) => {
      expect(await missingLegacyRecords(root, ['clients'])).toStrictEqual([
        'clients:clients-missing no legacy record at 1440',
        'clients:clients-missing no legacy record at 390',
        'clients:clients-named no legacy record at 390',
      ]);
    });
  });

  it('has an old route row for every path of parity/pages.mjs', async () => {
    const routes = new Set(
      (await readAll()).flatMap(({ area, text }) =>
        parseList(area, text).rows.map((row) => row.route),
      ),
    );
    const missing = PAGES.map((page) => page.path).filter((path) => !routes.has(path));
    expect(missing).toEqual([]);
  });
});
