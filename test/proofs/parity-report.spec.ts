import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { normalise, type RecordData } from '../../parity/report/compare.mjs';
import { writeReport } from '../../parity/report/write.mjs';
import { keyOf, pair, png, record, TARGETS } from '../support/parity-fixtures';

// The report is written from small areas and records in a temporary folder, with no legacy and no
// new system running. Each run gives the exit code and the page.

const LIST = `| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| clients-list | the list shows the clients | /clients | covered | |
| clients-edit | the edit form saves | /clients/edit | covered | |
| clients-export | the export of the list | /clients/export | pending | |

| break | kind | noticed by | reason |
| --- | --- | --- | --- |
| clients-sort | value | clients-list | |
`;

interface AreaFiles {
  area: string;
  list: string;
  legacy: RecordData[];
  replay: RecordData[];
  shots?: { legacy?: Record<string, Buffer>; replay?: Record<string, Buffer> };
}

// The records of the base area: two holding rows and a pending row with no records.
function base(): Pick<AreaFiles, 'list' | 'legacy' | 'replay'> {
  const same = [...pair('clients-list'), ...pair('clients-edit')];
  return { list: LIST, legacy: same, replay: same.map((item) => ({ ...item })) };
}

// Writes the areas into a temporary folder, runs the report, and removes the folder.
async function report(areas: AreaFiles[]): Promise<{ code: number; html: string }> {
  const root = await mkdtemp(join(tmpdir(), 'parity-report-'));
  try {
    const inputs = [];
    for (const area of areas) {
      inputs.push(await writeArea(root, area));
    }
    const outDir = join(root, 'out');
    const code = writeReport({ areas: inputs, targets: TARGETS, outDir });
    return { code, html: await readFile(join(outDir, 'index.html'), 'utf8') };
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

async function writeArea(root: string, area: AreaFiles) {
  const dir = join(root, area.area);
  const legacyDir = join(dir, 'legacy');
  const replayDir = join(dir, 'replay');
  await mkdir(legacyDir, { recursive: true });
  await mkdir(replayDir, { recursive: true });
  const listFile = join(dir, 'list.md');
  await writeFile(listFile, area.list);
  await writeSide(legacyDir, area.legacy, area.shots?.legacy ?? {});
  await writeSide(replayDir, area.replay, area.shots?.replay ?? {});
  return { area: area.area, listFile, legacyDir, replayDir };
}

async function writeSide(dir: string, records: RecordData[], shots: Record<string, Buffer>) {
  for (const item of records) {
    await writeFile(join(dir, `${keyOf(item)}.json`), JSON.stringify(item));
  }
  for (const [name, image] of Object.entries(shots)) {
    await writeFile(join(dir, `${name}.png`), image);
  }
}

// The ids of the rows the page flags as problems.
function flagged(html: string): string[] {
  return [...html.matchAll(/<details id="([^"]+)"[^>]*data-problem="true"/g)].map(
    (match) => match.at(1) ?? '',
  );
}

describe('the report exit code and page', () => {
  it('gives 0 for unchanged records', async () => {
    const result = await report([{ area: 'clients', ...base() }]);
    expect(result.code).toBe(0);
    expect(flagged(result.html)).toEqual([]);
  });

  it('gives 0 when the requests come in another order', async () => {
    const data = base();
    const replay = data.replay.map((item) => ({
      ...item,
      requests: [...item.requests].reverse(),
    }));
    const result = await report([{ ...data, replay, area: 'clients' }]);
    expect(result.code).toBe(0);
  });

  it('gives 1 and marks only the row with a changed text', async () => {
    const data = base();
    data.replay[2] = record('clients-edit', 1440, { texts: ['Saved'] });
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.code).toBe(1);
    expect(flagged(result.html)).toEqual(['clients-edit']);
  });

  it('gives 1 and marks only the row with a changed request', async () => {
    const data = base();
    data.replay[2] = record('clients-edit', 1440, {
      requests: [{ method: 'GET', path: '/api/clients', status: 500 }],
    });
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.code).toBe(1);
    expect(flagged(result.html)).toEqual(['clients-edit']);
  });

  it('gives 1 and marks only the row with a changed behaviour', async () => {
    const data = base();
    data.replay[0] = record('clients-list', 1440, { behaviour: [{ step: 0, path: '/other' }] });
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.code).toBe(1);
    expect(flagged(result.html)).toEqual(['clients-list']);
  });

  it('gives 1 and marks only the row whose legacy record is removed', async () => {
    const data = base();
    data.legacy.splice(2, 1);
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.code).toBe(1);
    expect(flagged(result.html)).toEqual(['clients-edit']);
  });

  it('gives 1 and marks only the row whose replay record is removed', async () => {
    const data = base();
    data.replay.splice(0, 1);
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.code).toBe(1);
    expect(flagged(result.html)).toEqual(['clients-list']);
  });

  it('gives 1 and marks a pending row whose record changed', async () => {
    const data = base();
    data.legacy.push(...pair('clients-export', { texts: ['Export'] }));
    data.replay.push(...pair('clients-export', { texts: ['Exported'] }));
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.code).toBe(1);
    expect(flagged(result.html)).toEqual(['clients-export']);
  });

  it('gives 1 and marks a pending row whose legacy record is removed', async () => {
    const data = base();
    data.replay.push(...pair('clients-export'));
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.code).toBe(1);
    expect(flagged(result.html)).toEqual(['clients-export']);
  });

  it('gives 1 for an unsteady row', async () => {
    const data = base();
    const list = LIST.replace('| covered |', '| unsteady |');
    const result = await report([{ area: 'clients', ...data, list }]);
    expect(result.code).toBe(1);
    expect(flagged(result.html)).toEqual(['clients-list']);
  });

  it('gives 1 for a break that no record notices and that has no reason', async () => {
    const data = base();
    const list = `${LIST}| clients-orphan | effect | | |\n`;
    const result = await report([{ area: 'clients', ...data, list }]);
    expect(result.code).toBe(1);
    expect(result.html).toContain('clients-orphan');
  });

  it('shows a changed pixel area and its share, and still gives 0', async () => {
    const data = base();
    const shots = {
      legacy: { 'clients-list.1440': png(10, 10, () => 7) },
      replay: { 'clients-list.1440': png(10, 10, (x, y) => (x < 2 && y < 5 ? 9 : 7)) },
    };
    const result = await report([{ area: 'clients', ...data, shots }]);
    expect(result.code).toBe(0);
    expect(result.html).toContain('10.00% of pixels differ');
  });

  it('shows a normalised password as its placeholder and counts it', async () => {
    const login = (password: string) =>
      normalise(
        record('clients-edit', 1440, {
          requests: [{ method: 'POST', path: '/api/login', body: { password }, status: 200 }],
        }),
      );
    const data = base();
    data.legacy[2] = login('hunter2');
    data.replay[2] = login('hunter2');
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.code).toBe(0);
    expect(result.html).toContain('&lt;password:1&gt;');
    expect(result.html).not.toContain('hunter2');
    expect(result.html).toMatch(/<td>password<\/td>.*?<td>1<\/td><td>1<\/td><td>equal<\/td>/);
  });

  it('escapes recorded markup', async () => {
    const data = base();
    const markup = '<img src=x onerror=alert(1)>';
    data.legacy[0] = record('clients-list', 1440, { texts: [markup] });
    data.replay[0] = record('clients-list', 1440, { texts: [markup] });
    const result = await report([{ area: 'clients', ...data }]);
    expect(result.html).not.toContain(markup);
    expect(result.html).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });

  it('combines several areas, a named difference and a break table', async () => {
    const clients = base();
    const deleted = [...pair('clients-delete')];
    clients.list = LIST.replace(
      '| clients-export |',
      '| clients-delete | a delete asks first | /clients/delete | named difference | R7 security: refused |\n| clients-export |',
    );
    clients.legacy.push(...deleted);
    clients.replay.push(...pair('clients-delete', { texts: ['Deleted'] }));
    const users = {
      area: 'users',
      list: `| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| users-list | the list shows the users | /users | covered | |

| break | kind | noticed by | reason |
| --- | --- | --- | --- |
| users-limit | condition | | the limit is only in the database |
`,
      legacy: pair('users-list'),
      replay: pair('users-list'),
    };
    const result = await report([{ area: 'clients', ...clients }, users]);
    expect(result.code).toBe(0);
    expect(result.html).toContain('data-area="users"');
    expect(result.html).toContain('0 broken, 3 holding, 1 named differences, 1 not proven.');
    expect(result.html).toContain('R7 security: refused');
  });
});
