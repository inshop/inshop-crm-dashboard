import { PNG } from 'pngjs';
import type { RecordData } from '../../parity/report/compare.mjs';

// The records, the area list and the images the parity proofs are written from. They are small,
// and no legacy or new system runs for them.

export const TARGETS = {
  legacy: { commit: '1111111', time: '2026-12-28T10:00:00Z' },
  replay: { commit: '2222222', time: '2026-12-28T10:05:00Z' },
};

export function record(id: string, width: number, patch: Partial<RecordData> = {}): RecordData {
  return {
    id,
    width,
    title: 'Clients - Admin',
    texts: ['Clients'],
    requests: [
      { method: 'GET', path: '/api/clients', status: 200 },
      { method: 'GET', path: '/api/groups', status: 200 },
    ],
    behaviour: [{ step: 0, path: '/clients' }],
    replaced: { password: 0, token: 0 },
    ...patch,
  };
}

// The two widths of one row, with the same patch on each.
export function pair(id: string, patch: Partial<RecordData> = {}): RecordData[] {
  return [record(id, 1440, patch), record(id, 390, patch)];
}

export function keyOf(item: RecordData): string {
  return `${item.id}.${String(item.width)}`;
}

export function records(items: RecordData[]): Map<string, RecordData> {
  return new Map(items.map((item): [string, RecordData] => [keyOf(item), item]));
}

export function png(
  width: number,
  height: number,
  paint: (x: number, y: number) => number,
): Buffer {
  const image = new PNG({ width, height });
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      image.data.fill(paint(x, y), at, at + 4);
    }
  }
  return PNG.sync.write(image);
}

export const CLIENTS = `| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| clients-list | the list shows the clients | /clients | covered | |
| clients-edit | the edit form saves | /clients/edit | covered | |
| clients-delete | a delete asks first | /clients/delete | named difference | R7 security: refused |
| clients-export | the export of the list | /clients/export | pending | |
| clients-import | the import | /clients/import | absent | the legacy has no import |
| clients-admin | the admin only | /clients/admin | not provable | the fixture has no admin role |

| break | kind | noticed by | reason |
| --- | --- | --- | --- |
| clients-sort | value | clients-list | |
`;

// The records of the base scenario: two holding rows, a named difference that differs, and the
// pending, absent and not provable rows with no records.
export function base(): { legacy: RecordData[]; replay: RecordData[] } {
  const same = [...pair('clients-list'), ...pair('clients-edit')];
  const legacy = [...same, ...pair('clients-delete')];
  const replay = [...same, ...pair('clients-delete', { texts: ['Deleted'] })];
  return { legacy, replay };
}
