import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// The architecture section of .swarmloop.json names, for each rule, its check and its
// proof, or a review, or a changed form. The proofs run in the test check.
const ROOT = resolve(import.meta.dirname, '../..');

// The proof file of each check. A check with no entry here, or with a missing file, fails.
const PROOFS: Record<string, string> = {
  format: 'test/proofs/lint.spec.ts',
  lint: 'test/proofs/lint.spec.ts',
  typecheck: 'test/proofs/toolchain.spec.ts',
  test: 'test/proofs/toolchain.spec.ts',
  build: 'test/proofs/toolchain.spec.ts',
  modules: 'test/proofs/shape.spec.ts',
  boundaries: 'test/proofs/shape.spec.ts',
  unused: 'test/proofs/shape.spec.ts',
  secrets: 'test/proofs/supply-chain.spec.ts',
  smoke: 'test/proofs/running.spec.ts',
  'legacy-smoke': 'test/proofs/legacy-smoke.spec.ts',
  'legacy-recording': 'test/proofs/parity-session.spec.ts',
  'parity-sign-in': 'test/proofs/parity-run.spec.ts',
  'parity-dictionaries': 'test/proofs/parity-run.spec.ts',
  'parity-clients': 'test/proofs/parity-run.spec.ts',
  'parity-users': 'test/proofs/parity-run.spec.ts',
  'parity-projects': 'test/proofs/parity-run.spec.ts',
  'parity-dashboard': 'test/proofs/parity-run.spec.ts',
  'parity-calendar': 'test/proofs/parity-run.spec.ts',
};

interface Rule {
  check?: string | string[];
  proof?: string;
  review?: string;
  changed?: string;
}

const config = JSON.parse(readFileSync(resolve(ROOT, '.swarmloop.json'), 'utf8')) as {
  checks: { name: string; cores: number; browserCores?: number }[];
  architecture: { rules: Record<string, Rule> };
};
const rules = Object.entries(config.architecture.rules);
const checkNames = new Set(config.checks.map((check) => check.name));

describe('the checks of .swarmloop.json', () => {
  it('gives every check a proof file that exists', () => {
    for (const check of checkNames) {
      expect(PROOFS[check], check).toBeDefined();
      expect(existsSync(resolve(ROOT, PROOFS[check])), check).toBe(true);
    }
  });

  it('gives every check an integer cores of at least 1, and legacy-smoke a browser of 1 core', () => {
    for (const check of config.checks) {
      expect(Number.isInteger(check.cores) && check.cores >= 1, check.name).toBe(true);
    }
    expect(config.checks.find((check) => check.name === 'legacy-smoke')?.browserCores).toBe(1);
  });
});

describe('the architecture section of .swarmloop.json', () => {
  it('gives every rule exactly one entry form', () => {
    for (const [name, rule] of rules) {
      const forms = ['check', 'review', 'changed'].filter((key) => key in rule);
      expect(forms, name).toHaveLength(1);
    }
  });

  it('names a check that exists for every rule with a check', () => {
    for (const [name, rule] of rules) {
      const named = [rule.check ?? []].flat();
      for (const check of named) {
        expect(checkNames.has(check), `${name} names ${check}`).toBe(true);
      }
    }
  });

  it('names a proof file that exists for every rule with a check', () => {
    for (const [name, rule] of rules) {
      if (rule.check !== undefined) {
        expect(rule.proof, name).toBeDefined();
        expect(existsSync(resolve(ROOT, rule.proof ?? '')), name).toBe(true);
      }
    }
  });
});
