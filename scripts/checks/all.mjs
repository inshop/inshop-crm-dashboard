import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runIfMain } from './cli.mjs';

// Runs every check declared in .swarmloop.json, in order, and fails when one fails.
// CI runs it, so the list of checks is written only once. A check whose `services` is not an
// empty list is left out: CI runs it in the job that has its services up.
const ROOT = resolve(import.meta.dirname, '../..');

// Whether a check needs the services: true unless its `services` is an empty list. A check
// without the key starts all of the services, so it needs them.
/**
 * @param {{ name: string, services?: string[] }} check
 * @returns {boolean}
 */
export function needsServices(check) {
  return !(Array.isArray(check.services) && check.services.length === 0);
}

// The checks this script runs: those whose `services` is an empty list.
/**
 * @param {{ name: string, run: string, services?: string[] }[]} checks
 * @returns {{ name: string, run: string, services?: string[] }[]}
 */
export function checksToRun(checks) {
  return checks.filter((check) => !needsServices(check));
}

function runChecks(checks) {
  const failed = [];
  for (const check of checks) {
    process.stdout.write(`\n== ${check.name}: ${check.run}\n`);
    const result = spawnSync('/bin/sh', ['-c', check.run], { cwd: ROOT, stdio: 'inherit' });
    if (result.status !== 0) {
      failed.push(check);
    }
  }

  if (failed.length > 0) {
    process.stderr.write(`failed checks: ${failed.map((check) => check.name).join(', ')}\n`);
    process.exitCode = 1;
  }
}

runIfMain(import.meta.url, () => {
  const { checks } = JSON.parse(readFileSync(resolve(ROOT, '.swarmloop.json'), 'utf8'));
  const left = checks.filter(needsServices).map((check) => check.name);
  if (left.length > 0) {
    process.stdout.write(`left out, they need the services: ${left.join(', ')}\n`);
  }
  runChecks(checksToRun(checks));
});
