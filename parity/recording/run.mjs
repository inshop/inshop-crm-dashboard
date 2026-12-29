import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { openRecorder } from '../../scripts/checks/browser.mjs';
import { finish, messageOf, runIfMain } from '../../scripts/checks/cli.mjs';
import { clockNow } from '../clock.mjs';
import { WIDTHS } from '../report/compare.mjs';
import { writeReport } from '../report/write.mjs';
import { cdpUrl, newCommit, recordingUrl, targetOf } from '../settings.mjs';
import { restoreSnapshot } from '../snapshot.mjs';
import { loadArea } from './scenarios.mjs';
import { emptyFolder, writeRecord } from './store.mjs';

// The parity run of one area: it records the area's scenarios on the legacy target, or replays them
// on either target and judges the replay against the records with the report. The browser is given
// in, so a proof runs the whole flow with a fake recorder and the services of a fake.
const ROOT = resolve(import.meta.dirname, '../..');
// The API prefix each target answers its API under: the old admin's proxy, and the new API.
const API_PREFIX = { legacy: '/api/proxy', new: '/api' };
// The old admin's package in legacy-pins.json, whose commit the report names for the legacy target.
const LEGACY_PIN = 'inshop-crm-admin';
// An area is a plain slug: its name becomes a folder of parity/screens and a part of the paths the run
// reads, deletes and writes, so anything else is refused before any of them is touched.
const AREA = /^[a-z][a-z0-9-]*$/;

/**
 * @typedef {{
 *   area: string,
 *   record?: boolean,
 *   root?: string,
 *   env?: Partial<NodeJS.ProcessEnv>,
 *   open?: typeof openRecorder,
 *   services?: { restoreSnapshot: () => Promise<void> },
 * }} RunOptions
 */

// Records or replays one area and gives back its problems, an empty list when it passes. A recording
// is refused on any target but legacy, and writes nothing then.
/**
 * @param {RunOptions} options
 * @returns {Promise<string[]>}
 */
export async function runParity({
  area,
  record = false,
  root = ROOT,
  env,
  open = openRecorder,
  services = { restoreSnapshot },
}) {
  if (!AREA.test(area)) {
    return [`no such area: ${area}, an area is a lowercase name of letters, digits and hyphens`];
  }
  const { marker, scenarios } = await loadArea(root, area);
  const job = { area, root, env, marker, scenarios, open, services, target: targetOf(env, marker) };
  if (!record) {
    return replayArea(job);
  }
  if (job.target !== 'legacy') {
    return [`recording is refused on the ${job.target} target: only legacy is recorded`];
  }
  return recordArea(job);
}

// Records the scenarios into the area's records folder, which is emptied first when there are any.
async function recordArea(job) {
  if (job.scenarios.length > 0) {
    emptyFolder(recordsDir(job));
  }
  return captureScenarios(job, recordsDir(job));
}

// Replays the scenarios into the report folder, coverage/parity/<area>, then reports. The replay's records
// are emptied first, so no record of an earlier run can pass.
async function replayArea(job) {
  const outDir = join(job.root, 'coverage', 'parity', job.area);
  const replayDir = join(outDir, 'records');
  emptyFolder(replayDir);
  const problems = await captureScenarios(job, replayDir);
  return [...problems, ...reportProblems(job, outDir, replayDir)];
}

// Opens the recorder of the target, and records each scenario at each width after a restore of the
// old data. The recorder is opened only when there is a scenario, and is always closed.
async function captureScenarios(job, dir) {
  if (job.scenarios.length === 0) {
    return [];
  }
  const { recorder, close } = await job.open(
    recordingUrl(job.env, job.marker),
    cdpUrl(job.env),
    API_PREFIX[job.target],
  );
  try {
    const problems = [];
    for (const scenario of job.scenarios) {
      for (const width of WIDTHS) {
        problems.push(...(await captureOne(job, recorder, dir, scenario, width)));
      }
    }
    return problems;
  } finally {
    await close();
  }
}

// Records one scenario at one width, and gives back a problem naming both when it fails. The run goes on.
async function captureOne(job, recorder, dir, scenario, width) {
  try {
    await job.services.restoreSnapshot();
    const shot = await recorder.record({
      path: scenario.path,
      user: scenario.user,
      steps: scenario.steps,
      width,
      time: clockNow(),
    });
    writeRecord(
      dir,
      {
        id: scenario.id,
        width,
        title: shot.title,
        texts: shot.texts,
        requests: shot.requests,
        behaviour: shot.behaviour,
        replaced: { password: 0, token: 0 },
      },
      shot.screenshot,
    );
    return [];
  } catch (error) {
    return [`${scenario.id} at ${String(width)}: ${messageOf(error)}`];
  }
}

// Judges the replay against the records with the report. A failing row gives a problem naming the
// report page; a missing list or a failed write gives its message.
function reportProblems(job, outDir, replayDir) {
  const time = clockNow().toISOString();
  try {
    const legacy = legacyCommit(job.root);
    const code = writeReport({
      areas: [
        {
          area: job.area,
          listFile: join(job.root, 'docs', 'parity', 'screens', `${job.area}.md`),
          legacyDir: recordsDir(job),
          replayDir,
        },
      ],
      targets: {
        legacy: { commit: legacy, time },
        replay: { commit: job.target === 'legacy' ? legacy : newCommit(job.env), time },
      },
      outDir,
    });
    return code === 0
      ? []
      : [`the report has a failing row or area: see ${join(outDir, 'index.html')}`];
  } catch (error) {
    return [messageOf(error)];
  }
}

function recordsDir(job) {
  return join(job.root, 'parity', 'screens', job.area, 'records');
}

function legacyCommit(root) {
  const pins = JSON.parse(readFileSync(join(root, 'legacy-pins.json'), 'utf8'));
  return pins[LEGACY_PIN].commit;
}

runIfMain(import.meta.url, async () => {
  const args = process.argv.slice(2);
  const area = args.find((arg) => !arg.startsWith('--'));
  if (area === undefined) {
    finish('parity', ['no area given: npm run parity -- <area> [--record]']);
    return;
  }
  const problems = await runParity({
    area,
    record: args.includes('--record'),
    open: openRecorder,
    services: { restoreSnapshot },
  }).catch((error) => [messageOf(error)]);
  finish('parity', problems);
});
