import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checksToRun, needsServices } from '../../scripts/checks/all.mjs';
import { jobBlock, stepsOf } from '../support/workflow';

// Every declared check runs in some CI job: either its own step with its exact command, or the
// all.mjs step, which runs the checks whose services are empty. The checks and the workflow are read
// from the repository, and the cases edit a copy of the workflow text.
const ROOT = resolve(import.meta.dirname, '../..');
const ALL = 'scripts/checks/all.mjs';
const SMOKE_STEP = 'run: npm run legacy-smoke';
const LISTENER_CONDITION = "if: failure() && steps.domain.outcome == 'failure'";
const MATRIX_AREA = '${{ matrix.area }}';

interface Check {
  name: string;
  run: string;
  services?: string[];
}

// The values of the parity job's `area` matrix, which its run command names once per value.
function matrixAreas(workflow: string): string[] {
  const list = /area: \[([^\]]*)\]/.exec(jobBlock(workflow, 'parity'))?.[1] ?? '';
  return list.split(',').map((area) => area.trim());
}

// The run commands of the workflow. A command with `${{ matrix.area }}` is one command per area.
function runCommands(workflow: string): Set<string> {
  const areas = matrixAreas(workflow);
  return new Set(
    [...workflow.matchAll(/^\s*run:\s*(.+?)\s*$/gm)].flatMap((match) =>
      match[1].includes(MATRIX_AREA)
        ? areas.map((area) => match[1].replaceAll(MATRIX_AREA, area))
        : [match[1]],
    ),
  );
}

function unrunChecks(checks: Check[], workflow: string): string[] {
  const commands = runCommands(workflow);
  const viaAll = workflow.includes(ALL)
    ? new Set<string>(checksToRun(checks).map((check: Check) => check.name))
    : new Set<string>();
  return checks
    .filter((check) => !commands.has(check.run) && !viaAll.has(check.name))
    .map((check) => check.name);
}

// The step of the compose job that contains the text.
function composeStep(workflow: string, text: string): string {
  return stepsOf(jobBlock(workflow, 'compose')).find((step) => step.includes(text)) ?? '';
}

// The listener step runs only after a failed domain start.
function listenerIsConditional(workflow: string): boolean {
  return composeStep(workflow, 'Print what listens').includes(LISTENER_CONDITION);
}

const config = JSON.parse(readFileSync(resolve(ROOT, '.swarmloop.json'), 'utf8')) as {
  checks: Check[];
};
const checks = config.checks;
const workflow = readFileSync(resolve(ROOT, '.github/workflows/ci.yml'), 'utf8');
const override = readFileSync(resolve(ROOT, '.github/compose.domain-test.yaml'), 'utf8');
const compose = readFileSync(resolve(ROOT, 'docker-compose.yml'), 'utf8');

describe('the CI jobs run every declared check', () => {
  it('names no check that no CI job runs', () => {
    expect(unrunChecks(checks, workflow)).toStrictEqual([]);
  });

  it('names the check of an area that the parity matrix leaves out', () => {
    const without = workflow.replace('dashboard, ', '');
    expect(unrunChecks(checks, without)).toStrictEqual(['parity-dashboard']);
  });

  it('names legacy-smoke when its steps are removed', () => {
    const without = workflow.replaceAll(SMOKE_STEP, '');
    expect(unrunChecks(checks, without)).toStrictEqual(['legacy-smoke']);
  });

  it('names the checks that all.mjs runs when its step is removed', () => {
    const without = workflow.replace(ALL, '');
    const expected = checksToRun(checks).map((check: Check) => check.name);
    expect(unrunChecks(checks, without)).toStrictEqual(expected);
  });

  it('leaves legacy-smoke out of the checks that all.mjs runs', () => {
    const needing = checks.filter(needsServices).map((check) => check.name);
    expect(needing).toContain('legacy-smoke');
    expect(checksToRun(checks).map((check) => check.name)).not.toContain('legacy-smoke');
  });

  it('runs a check whose services are empty and leaves out the others', () => {
    const declared = [
      { name: 'lint', run: 'npm run lint', services: [] },
      { name: 'legacy-smoke', run: 'npm run legacy-smoke' },
      { name: 'parity-check', run: 'npm run parity-check', services: ['legacy-db'] },
      { name: 'plain-check', run: 'npm run plain-check' },
    ];
    expect(checksToRun(declared)).toStrictEqual([
      { name: 'lint', run: 'npm run lint', services: [] },
    ]);
  });

  it.each(['legacy', 'legacy-again'])(
    'starts the services in %s, then runs the smoke once after they are up, with no needs',
    (job) => {
      const block = jobBlock(workflow, job);
      expect(block).toContain('docker compose --profile legacy up --wait legacy-admin legacy-mail');
      expect(block.match(/run: npm run legacy-smoke/g)?.length, job).toBe(1);
      expect(block.indexOf('wait "$services"'), job).toBeLessThan(block.indexOf(SMOKE_STEP));
      expect(block, job).not.toMatch(/^ {4}needs:/m);
    },
  );

  it.each(['legacy', 'legacy-again'])(
    'starts the services of %s in the background, installs, then waits for them',
    (job) => {
      const start =
        stepsOf(jobBlock(workflow, job)).find((step) =>
          step.includes('up --wait legacy-admin legacy-mail'),
        ) ?? '';
      const order = [
        'up --wait legacy-admin legacy-mail &',
        'services=$!',
        'npm ci',
        'npx playwright install --with-deps chromium',
        'wait "$services"',
      ].map((text) => start.indexOf(text));
      expect(
        order.every((index) => index !== -1),
        job,
      ).toBe(true);
      expect(order, job).toStrictEqual([...order].sort((a, b) => a - b));
    },
  );
});

describe('the domain test on free loopback ports', () => {
  it('publishes only loopback ports for traefik, in place of the base ports', () => {
    expect(override).toContain('ports: !override');
    expect(override).toContain("- '127.0.0.1::80'");
    expect(override).toContain("- '127.0.0.1::443'");
  });

  it('keeps the base ports 80 and 443 in docker-compose.yml', () => {
    expect(compose).toContain("- '80:80'");
    expect(compose).toContain("- '443:443'");
  });

  it('checks each route on the published port, with the same URLs', () => {
    const step = composeStep(workflow, 'Check each route of the domain profile');
    expect(step).toContain('--profile domain port traefik "$1"');
    expect(step).toContain('https_port=$(traefik_port 443)');
    expect(step).toContain('http_port=$(traefik_port 80)');
    expect(step).toContain('--connect-to "test.inshop.test:443:$https_port"');
    expect(step).toContain('--connect-to "test.inshop.test:80:$http_port"');
    expect(step).toContain('https://test.inshop.test/');
    expect(step).toContain('http://test.inshop.test/');
    expect(step).not.toContain('--resolve');
  });

  it('prints the listeners only after a failed domain start, following that start', () => {
    const steps = stepsOf(jobBlock(workflow, 'compose'));
    const start = steps.findIndex((step) => step.includes('id: domain'));
    const listener = steps.findIndex((step) => step.includes('Print what listens'));
    expect(start).toBeGreaterThan(-1);
    expect(listener).toBeGreaterThan(start);
    expect(listenerIsConditional(workflow)).toBe(true);
  });

  it('refuses a listener step with no condition', () => {
    const without = workflow.replace(LISTENER_CONDITION, '');
    expect(listenerIsConditional(without)).toBe(false);
  });

  it('keeps the start and the restart of the compose job', () => {
    const job = jobBlock(workflow, 'compose');
    expect(job).toContain('run: docker compose up --wait');
    expect(job).toContain('docker compose down\n          docker compose up --wait');
  });
});
