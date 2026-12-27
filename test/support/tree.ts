import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { promisify } from 'node:util';

// The one helper that makes a temporary tree for a proof: the project's own config files, with
// the files the case gives. The tree sits under .proof-tmp/ in the repository, so the packages
// of the repository resolve from it, and the repository's ignore entries cannot hide the case.
export const ROOT = resolve(import.meta.dirname, '../..');

const CONFIG_FILES = [
  'ARCHITECTURE.md',
  '.dependency-cruiser.cjs',
  '.prettierrc',
  '.secretlintrc.json',
  'eslint.config.mjs',
  'knip.json',
  'next.config.ts',
  'package.json',
  'scripts/checks/map.mjs',
  'tsconfig.json',
  'vitest.config.ts',
];

interface RunResult {
  code: number;
  output: string;
}

// Makes the tree, runs body with its path, and removes the tree when body is done.
export async function withTree<T>(
  files: Record<string, string>,
  body: (root: string) => T | Promise<T>,
): Promise<T> {
  const config: Record<string, string> = {};
  for (const name of CONFIG_FILES) {
    config[name] = await readFile(join(ROOT, name), 'utf8');
  }
  await mkdir(join(ROOT, '.proof-tmp'), { recursive: true });
  const root = await mkdtemp(join(ROOT, '.proof-tmp', 'tree-'));
  try {
    for (const [name, content] of Object.entries({ ...config, ...files })) {
      await mkdir(dirname(join(root, name)), { recursive: true });
      await writeFile(join(root, name), content);
    }
    return await body(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

// Runs a script with node, with the tree as its working directory, and returns its exit code
// and its output.
export async function runNode(script: string, args: string[], root: string): Promise<RunResult> {
  try {
    const { stdout, stderr } = await promisify(execFile)(process.execPath, [script, ...args], {
      cwd: root,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
      maxBuffer: 64 * 1024 * 1024,
    });
    return { code: 0, output: stdout + stderr };
  } catch (error) {
    const failure = error as { code?: unknown; stdout?: string; stderr?: string };
    return {
      code: typeof failure.code === 'number' ? failure.code : 1,
      output: `${failure.stdout ?? ''}${failure.stderr ?? ''}`,
    };
  }
}
