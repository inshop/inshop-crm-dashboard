import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runIn } from './services.mjs';

// The fixed data of the old API: the demo database saved from legacy-db as a pg_dump file, and
// the one label that the snapshot lacks, which the label pages need.
const FILES = [
  resolve(import.meta.dirname, 'snapshot.sql'),
  resolve(import.meta.dirname, 'legacy/label.sql'),
];
const PSQL = ['psql', '-q', '-v', 'ON_ERROR_STOP=1', '-U', 'api', '-d', 'api'];

// Replaces the old API's database with the fixed data: drops and creates it, then loads the
// snapshot and the label. A command that exits non-zero fails the restore with its error output.
export async function restoreSnapshot() {
  await mustSucceed(['dropdb', '--force', '--if-exists', '-U', 'api', 'api']);
  await mustSucceed(['createdb', '-U', 'api', 'api']);
  for (const file of FILES) {
    await mustSucceed(PSQL, readFileSync(file, 'utf8'));
  }
}

async function mustSucceed(args, input) {
  const result = await runIn('legacy-db', args, { input });
  if (result.exitCode !== 0) {
    throw new Error(`${args[0]} exited ${String(result.exitCode)}: ${result.stderr.trim()}`);
  }
}
