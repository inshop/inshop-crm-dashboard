import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PAGES } from '../../parity/pages.mjs';
import { parseList } from '../../parity/report/coverage.mjs';

// The coverage list: docs/PARITY.md links one area file per area, and each area file holds the rows
// of the old admin's behaviour, all of them pending until they are recorded.

const ROOT = resolve(import.meta.dirname, '../..');
const AREAS = ['sign-in', 'dictionaries', 'clients', 'users', 'projects', 'dashboard', 'calendar'];

async function readAreaFile(area: string): Promise<string> {
  const path = resolve(ROOT, 'docs/parity/screens', `${area}.md`);
  try {
    return await readFile(path, 'utf8');
  } catch {
    throw new Error(`${area}: ${path} is missing`);
  }
}

async function readAll(): Promise<{ area: string; text: string }[]> {
  return Promise.all(AREAS.map(async (area) => ({ area, text: await readAreaFile(area) })));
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

  it('has every row pending', async () => {
    const notPending = (await readAll()).flatMap(({ area, text }) =>
      parseList(area, text)
        .rows.filter((row) => row.status !== 'pending')
        .map((row) => `${area}:${row.id} is ${row.status}`),
    );
    expect(notPending).toEqual([]);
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
