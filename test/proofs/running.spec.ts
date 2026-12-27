import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkDockerfile, checkSmoke } from '../../scripts/checks/smoke.mjs';

// The smoke check starts a server folder the way the image does. A proof points it at a
// fixture that breaks one rule, and at the real Dockerfile.
const ROOT = resolve(import.meta.dirname, '../..');
const FIXTURES = resolve(import.meta.dirname, 'fixtures');
const DOCKERFILE = resolve(ROOT, 'Dockerfile');

describe('the smoke check refuses a bad server', { timeout: 120_000 }, () => {
  it('refuses a server whose page answers an error', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'answers-error'), DOCKERFILE);
    expect(problems.join('\n')).toContain('the page answers 500, not 200');
  });

  it('refuses a server that never listens', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'never-listens'), DOCKERFILE);
    expect(problems.join('\n')).toContain('the server does not answer');
  });

  it('refuses a server that ignores SIGTERM', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'ignores-sigterm'), DOCKERFILE);
    expect(problems.join('\n')).toContain('does not stop on SIGTERM');
  });

  it('accepts a server that answers its page and exits with 143 on SIGTERM', async () => {
    const problems = await checkSmoke(resolve(FIXTURES, 'exits-on-sigterm'), DOCKERFILE);
    expect(problems).toStrictEqual([]);
  });

  it('refuses a Dockerfile with no USER', () => {
    expect(checkDockerfile('FROM node:26-bookworm-slim\nCMD ["node", "server.js"]\n')).toHaveLength(
      1,
    );
  });

  it('passes the Dockerfile that sets a non-root USER', () => {
    expect(checkDockerfile(readFileSync(DOCKERFILE, 'utf8'))).toStrictEqual([]);
  });
});
