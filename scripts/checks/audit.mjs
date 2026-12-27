import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { finish, runIfMain } from './cli.mjs';

const run = promisify(execFile);
const BLOCKING_SEVERITIES = new Set(['high', 'critical']);

// Returns the problems of an npm audit report. A high or critical hole that has a
// fixed version fails the check, and so does a report that npm did not give, which names
// npm's own error when it has one.
export function auditProblems(output, stderr = '') {
  let report;
  try {
    report = JSON.parse(output);
  } catch {
    return [noAnswer('npm audit gave no report', undefined, stderr)];
  }
  if (!isRecord(report) || !isRecord(report.vulnerabilities)) {
    return [noAnswer('npm audit gave no answer', report, stderr)];
  }
  return Object.entries(report.vulnerabilities).flatMap(([name, hole]) => {
    const blocking = isRecord(hole) && BLOCKING_SEVERITIES.has(hole.severity) && hole.fixAvailable;
    return blocking ? [`${name} has a ${hole.severity} hole with a fixed version`] : [];
  });
}

// npm audit exits with an error when it finds holes, so its output is read whatever the code.
async function auditOutput() {
  try {
    return await run('npm', ['audit', '--json']);
  } catch (error) {
    return { stdout: error.stdout ?? '', stderr: error.stderr ?? '' };
  }
}

// npm's own error for a report it did not give: the first non-empty text of the report's error
// summary, its error detail or its message, else npm's stderr. Empty when npm said nothing.
function npmError(report, stderr) {
  const fromReport = isRecord(report)
    ? [report.error?.summary, report.error?.detail, report.message]
    : [];
  const texts = [...fromReport, stderr].map((text) =>
    typeof text === 'string' ? text.trim() : '',
  );
  return texts.find((text) => text !== '') ?? '';
}

function noAnswer(text, report, stderr) {
  const detail = npmError(report, stderr);
  return detail === '' ? text : `${text}: ${detail}`;
}

function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

runIfMain(import.meta.url, async () => {
  const { stdout, stderr } = await auditOutput();
  finish('audit', auditProblems(stdout, stderr));
});
