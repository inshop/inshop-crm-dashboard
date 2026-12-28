import { join } from 'node:path';
import { ESLint } from 'eslint';
import prettier from 'prettier';
import { describe, expect, it } from 'vitest';
import { withTree } from '../support/tree';

// Each bad file is written into a temporary tree with the project's own configs, and the
// project's own ESLint and Prettier read it, so the proof fails if a config stops refusing it.
const LONG = Array.from(
  { length: 401 },
  (_, index) => `export const value${String(index)} = ${String(index)};`,
).join('\n');

const BRANCHES = Array.from(
  { length: 20 },
  (_, index) => `  if (n === ${String(index)}) total += 1;`,
).join('\n');

const FILES: Record<string, string> = {
  'src/clean.ts': 'export const value: number = 1;\n',
  'src/unformatted.ts': 'export const value    =   1\n',
  'src/floating.ts': 'async function work(): Promise<number> {\n  return 1;\n}\nwork();\n',
  'src/any.ts': 'export const value: any = 1;\n',
  'src/long.ts': `${LONG}\n`,
  'src/complex.ts': `export function count(n: number): number {\n  let total = 0;\n${BRANCHES}\n  return total;\n}\n`,
  'src/eval.ts': 'export const value = eval("1 + 1");\n',
  'src/exec.ts':
    "import { exec } from 'node:child_process';\nexport const run = (): void => {\n  exec('ls');\n};\n",
  'src/html.tsx':
    "export function Html() {\n  return <div dangerouslySetInnerHTML={{ __html: '<b>x</b>' }} />;\n}\n",
  'src/page.jsx':
    "export function Page() {\n  return <div dangerouslySetInnerHTML={{ __html: '<b>x</b>' }} />;\n}\n",
  'src/env.ts': 'export const port = process.env.PORT;\n',
  'src/env.js': 'export const port = process.env.PORT;\n',
  'src/bracket-env.ts': "export const port = process['env'].PORT;\n",
  'src/fetch.ts': "export const load = (): Promise<Response> => fetch('/api/clients');\n",
  'src/window-fetch.ts':
    "export const load = (): Promise<Response> => window.fetch('/api/clients');\n",
  'src/console.ts': "export const hello = (): void => {\n  console.log('hello');\n};\n",
  'src/app/api/[...path]/route.ts':
    "const upstream = process.env.API_URL ?? '';\nexport const forward = (path: string): Promise<Response> =>\n  fetch(`${upstream}${path}`);\n",
};

interface Verdict {
  formatted: boolean;
  rules: string[];
}

// Judges every file of the tree: whether Prettier accepts it, and the ESLint rules it breaks.
async function judgeTree(root: string): Promise<Record<string, Verdict>> {
  const eslint = new ESLint({ cwd: root });
  const verdicts: Record<string, Verdict> = {};
  for (const [file, code] of Object.entries(FILES)) {
    const filePath = join(root, file);
    const config = await prettier.resolveConfig(filePath);
    const formatted = await prettier.check(code, { ...config, filepath: filePath });
    const [result] = await eslint.lintText(code, { filePath });
    verdicts[file] = {
      formatted,
      rules: result.messages.map((message) => message.ruleId ?? ''),
    };
  }
  return verdicts;
}

describe('lint and format refuse the bad code', { timeout: 300_000 }, () => {
  // The tree is judged once, by the first test that needs it, under that test's timeout. The tests
  // that follow await the same judgement, so the tree is linted once and removed after it.
  let judgement: Promise<Record<string, Verdict>> | undefined;
  const verdictsOf = (): Promise<Record<string, Verdict>> => {
    judgement ??= withTree(FILES, judgeTree);
    return judgement;
  };

  it('refuses a badly formatted file and accepts a formatted one', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/unformatted.ts'].formatted).toBe(false);
    expect(verdicts['src/clean.ts'].formatted).toBe(true);
  });

  it('refuses a floating promise', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/floating.ts'].rules).toContain('@typescript-eslint/no-floating-promises');
  });

  it('refuses an any', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/any.ts'].rules).toContain('@typescript-eslint/no-explicit-any');
  });

  it('refuses a file of 401 counted lines', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/long.ts'].rules).toContain('max-lines');
  });

  it('refuses a function of complexity 21', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/complex.ts'].rules).toContain('complexity');
  });

  it('refuses eval', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/eval.ts'].rules).toContain('no-eval');
  });

  it('refuses a shell exec', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/exec.ts'].rules).toContain('no-restricted-syntax');
  });

  it('refuses dangerouslySetInnerHTML', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/html.tsx'].rules).toContain('no-restricted-syntax');
  });

  it('refuses dangerouslySetInnerHTML in a .jsx file', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/page.jsx'].rules).toContain('no-restricted-syntax');
  });

  it('refuses process.env outside the route', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/env.ts'].rules).toContain('no-restricted-syntax');
  });

  it('refuses process.env in a .js file outside the route', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/env.js'].rules).toContain('no-restricted-syntax');
  });

  it('refuses process.env read with a string key', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/bracket-env.ts'].rules).toContain('no-restricted-syntax');
  });

  it('refuses fetch outside the route and the client', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/fetch.ts'].rules).toContain('no-restricted-syntax');
  });

  it('refuses fetch called through window', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/window-fetch.ts'].rules).toContain('no-restricted-syntax');
  });

  it('refuses console in src', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/console.ts'].rules).toContain('no-console');
  });

  it('accepts the route that reads the settings and calls the API', async () => {
    const verdicts = await verdictsOf();
    const rules = verdicts['src/app/api/[...path]/route.ts'].rules;
    expect(rules).not.toContain('no-restricted-syntax');
    expect(rules).not.toContain('no-console');
  });

  it('accepts a clean file', async () => {
    const verdicts = await verdictsOf();
    expect(verdicts['src/clean.ts'].rules).toStrictEqual([]);
  });
});
