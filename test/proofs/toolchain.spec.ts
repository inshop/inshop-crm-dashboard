import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, runNode, withTree } from '../support/tree';

// Each tool gets a tree with one bad file, and the proof passes only when the tool refuses it.
const TSC = join(ROOT, 'node_modules/typescript7/bin/tsc');
const VITEST = join(ROOT, 'node_modules/vitest/vitest.mjs');
const NEXT = join(ROOT, 'node_modules/next/dist/bin/next');

const LAYOUT = [
  "import type { ReactNode } from 'react';",
  '',
  'export default function RootLayout({ children }: { children: ReactNode }) {',
  '  return (',
  '    <html lang="en">',
  '      <body>{children}</body>',
  '    </html>',
  '  );',
  '}',
  '',
].join('\n');

describe('the type check, the test runner and the build refuse bad code', () => {
  it('the type check refuses a type error', { timeout: 300_000 }, async () => {
    const result = await withTree(
      { 'src/typed.ts': 'export const value: number = "text";\n' },
      (root) => runNode(TSC, ['-p', 'tsconfig.json', '--noEmit'], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toMatch(/error TS\d+/);
  });

  it('the type check passes a tree with no type error', { timeout: 300_000 }, async () => {
    const result = await withTree({ 'src/typed.ts': 'export const value: number = 1;\n' }, (root) =>
      runNode(TSC, ['-p', 'tsconfig.json', '--noEmit'], root),
    );
    expect(result.code).toBe(0);
  });

  it('the test runner fails a failing spec', { timeout: 300_000 }, async () => {
    const spec =
      "import { expect, it } from 'vitest';\nit('fails', () => {\n  expect(1).toBe(2);\n});\n";
    const result = await withTree({ 'test/fails.spec.ts': spec }, (root) =>
      runNode(VITEST, ['run'], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toMatch(/1 failed/);
  });

  it('next build fails on a broken page', { timeout: 300_000 }, async () => {
    const result = await withTree(
      {
        'src/app/layout.tsx': LAYOUT,
        'src/app/page.tsx': 'export default function Page() {\n  return <Missing />;\n}\n',
      },
      (root) => runNode(NEXT, ['build'], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toContain('Missing');
  });
});
