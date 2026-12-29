import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { normalise } from '../report/compare.mjs';

// The folder of records: an empty one, so no record of an earlier run can pass.
/**
 * @param {string} dir
 */
export function emptyFolder(dir) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

// Writes one record and its screenshot as <row-id>.<width>. The record is normalised first, so no
// password or token value is written.
/**
 * @param {string} dir
 * @param {import('../report/compare.mjs').RecordData} record
 * @param {Buffer} screenshot
 */
export function writeRecord(dir, record, screenshot) {
  const name = `${record.id}.${String(record.width)}`;
  writeFileSync(join(dir, `${name}.json`), `${JSON.stringify(normalise(record), null, 2)}\n`);
  writeFileSync(join(dir, `${name}.png`), screenshot);
}
