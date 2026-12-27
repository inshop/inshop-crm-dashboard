import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { auditProblems } from '../../scripts/checks/audit.mjs';
import { checkSecrets } from '../../scripts/checks/secrets.mjs';
import { withTree } from '../support/tree';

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

describe('the dependencies check', () => {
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
});
