import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { auditProblems } from '../../scripts/checks/audit.mjs';
import { checkSecrets } from '../../scripts/checks/secrets.mjs';
import { ROOT, withTree } from '../support/tree';

// The proofs need no network: the audit reports are written here, and the secret is planted
// in a temporary tree.

function report(severity: string, fixAvailable: boolean | object): string {
  return JSON.stringify({
    auditReportVersion: 2,
    vulnerabilities: { 'some-package': { name: 'some-package', severity, fixAvailable } },
    metadata: {},
  });
}

describe('the secrets check', () => {
  it('fails a tree that has no lockfile', async () => {
    const problems = await withTree({}, checkSecrets);
    expect(problems).toContain('package-lock.json is missing');
  });

  it('fails a planted token and passes a tree without one', { timeout: 120_000 }, async () => {
    const clean = await withTree(
      { 'package-lock.json': '{}\n', 'notes.txt': 'nothing secret here\n' },
      checkSecrets,
    );
    expect(clean).toStrictEqual([]);

    // The password is generated at test time, so no file holds the whole secret.
    const password = randomBytes(12).toString('hex');
    const url = ['postgres://app:', password, '@db.internal:5432/app'].join('');
    const planted = await withTree(
      { 'package-lock.json': '{}\n', 'config.txt': `database = ${url}\n` },
      checkSecrets,
    );
    expect(planted.join('\n')).toContain('secretlint found a secret');
  });
});

describe('the dependency audit', () => {
  it('fails a high hole that has a fixed version', () => {
    expect(auditProblems(report('high', true))).toHaveLength(1);
  });

  it('fails a critical hole that has a fixed version', () => {
    expect(
      auditProblems(report('critical', { name: 'some-package', version: '2.0.0' })),
    ).toHaveLength(1);
  });

  it('passes a hole that has no fixed version', () => {
    expect(auditProblems(report('critical', false))).toStrictEqual([]);
  });

  it('passes a moderate hole', () => {
    expect(auditProblems(report('moderate', true))).toStrictEqual([]);
  });

  it('fails when npm gives no answer', () => {
    expect(auditProblems('')).toHaveLength(1);
    expect(auditProblems('{"error":{"code":"ENOTFOUND","summary":"no network"}}')).toHaveLength(1);
  });

  it('fails with one problem when the report is not an object', () => {
    expect(auditProblems('null')).toHaveLength(1);
    expect(auditProblems('5', 'npm ERR! failed')).toHaveLength(1);
  });

  it("names npm's error summary when npm gives no answer", () => {
    const problems = auditProblems('{"error":{"code":"ENOTFOUND","summary":"no network"}}');
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('no network');
  });

  it("names npm's message when the error has an empty summary", () => {
    const problems = auditProblems('{"error":{"summary":""},"message":"registry refused"}');
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('registry refused');
  });

  it("names npm's stderr when stdout is empty", () => {
    const problems = auditProblems('', 'npm ERR! network request failed');
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('npm ERR! network request failed');
  });
});

// The audit runs as a blocking step of the CI checks job, because it needs a network. The proof
// reads the workflow as text, with no YAML package.
const WORKFLOW = readFileSync(resolve(ROOT, '.github/workflows/ci.yml'), 'utf8');
const AUDIT_NAME = '      - name: Audit the dependencies';
const AUDIT_COMMAND =
  "sh -c 'cp -r /source /home/node/work && cd /home/node/work && npm run audit'";
// The audit step, from its name up to the compose job.
const AUDIT_STEP = / {6}- name: Audit the dependencies\n[\s\S]*?(?=\n {2}compose:)/;

// The lines of the checks job, up to the next job, which is at the same indent.
function checksJob(workflow: string): string[] {
  const lines = workflow.split('\n');
  const start = lines.indexOf('  checks:');
  if (start === -1) return [];
  const next = lines.findIndex((line, index) => index > start && /^ {2}\S/.test(line));
  return lines.slice(start, next === -1 ? lines.length : next);
}

// The steps of a job, each from its list item to the next one.
function stepsOf(job: string[]): string[][] {
  const starts = job.flatMap((line, index) => (/^ {6}- /.test(line) ? [index] : []));
  return starts.map((from, i) => job.slice(from, starts[i + 1] ?? job.length));
}

// A blocking audit step ends its command with the audit, runs no other check, and has no `if`
// or continue-on-error that would let a failure pass, on the step or on the job.
function isBlockingAudit(step: string[], job: string[]): boolean {
  const commands = step
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'));
  return (
    (commands.at(-1) ?? '').endsWith("npm run audit'") &&
    !step.join('\n').includes('all.mjs') &&
    !step.some((line) => /^\s*(- )?(if|continue-on-error):/.test(line)) &&
    !job.some((line) => /^ {4}(if|continue-on-error):/.test(line))
  );
}

function hasBlockingAudit(workflow: string): boolean {
  const job = checksJob(workflow);
  return stepsOf(job).some((step) => isBlockingAudit(step, job));
}

function auditMovedToCompose(): string {
  const step = WORKFLOW.match(AUDIT_STEP)?.[0] ?? '';
  return WORKFLOW.replace(AUDIT_STEP, '').replace(
    '  compose:\n    runs-on: ubuntu-latest\n    steps:\n',
    (head) => head + step,
  );
}

describe('the CI audit step', () => {
  it('finds a blocking audit step in the checks job of the real workflow', () => {
    expect(hasBlockingAudit(WORKFLOW)).toBe(true);
  });

  // Each copy edits the real workflow once. The edit must change the text, so no case passes on
  // a copy that is the same as the real file.
  const copies: [string, string][] = [
    ['the audit step removed', WORKFLOW.replace(AUDIT_STEP, '')],
    [
      'continue-on-error on the audit step',
      WORKFLOW.replace(AUDIT_NAME, `${AUDIT_NAME}\n        continue-on-error: true`),
    ],
    [
      'continue-on-error on the checks job',
      WORKFLOW.replace(
        '  checks:\n    runs-on: ubuntu-latest\n',
        '  checks:\n    runs-on: ubuntu-latest\n    continue-on-error: true\n',
      ),
    ],
    [
      'an if on the checks job',
      WORKFLOW.replace(
        '  checks:\n    runs-on: ubuntu-latest\n',
        "  checks:\n    runs-on: ubuntu-latest\n    if: github.ref == 'refs/heads/main'\n",
      ),
    ],
    ['|| true after the command', WORKFLOW.replace(AUDIT_COMMAND, `${AUDIT_COMMAND} || true`)],
    [
      '|| true inside the command',
      WORKFLOW.replace(AUDIT_COMMAND, AUDIT_COMMAND.replace("audit'", "audit || true'")),
    ],
    ['the command commented out', WORKFLOW.replace(AUDIT_COMMAND, `# ${AUDIT_COMMAND}`)],
    ['the audit step moved to the compose job', auditMovedToCompose()],
  ];

  it.each(copies)('refuses a checks job with %s', (_label, copy) => {
    expect(copy).not.toBe(WORKFLOW);
    expect(hasBlockingAudit(copy)).toBe(false);
  });
});
