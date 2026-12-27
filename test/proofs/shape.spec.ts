import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkStructure } from '../../scripts/checks/structure.mjs';
import { ROOT, runNode, withTree } from '../support/tree';

// Each bad tree is given to the project's own checks, and each must be refused.
const DEPCRUISE = join(ROOT, 'node_modules/.bin/depcruise');
const KNIP = join(ROOT, 'node_modules/.bin/knip');

const PAGE = 'export default function Page() {\n  return null;\n}\n';
const LIST = 'export const columns = 1;\n';

describe('the structure check refuses a bad tree', () => {
  it('passes a tree that holds the shape of the map', async () => {
    const problems = await withTree(
      { 'src/app/page.tsx': PAGE, 'src/sections/clients/list.ts': LIST },
      checkStructure,
    );
    expect(problems).toStrictEqual([]);
  });

  it('refuses a folder that the map does not name', async () => {
    const problems = await withTree({ 'src/rogue/thing.ts': LIST }, checkStructure);
    expect(problems.join('\n')).toContain('src/rogue/thing.ts is not in a folder or section area');
  });

  it('refuses a section area the map does not name', async () => {
    const problems = await withTree({ 'src/sections/rogue/list.ts': LIST }, checkStructure);
    expect(problems.join('\n')).toContain('src/sections/rogue/list.ts is not in a folder');
  });

  it('refuses a utils folder', async () => {
    const problems = await withTree({ 'src/components/utils/format.ts': LIST }, checkStructure);
    expect(problems.join('\n')).toContain('grab-bag');
  });

  it('refuses a folder of more than 12 files', async () => {
    const files = Object.fromEntries(
      Array.from({ length: 13 }, (_, index) => [`src/components/part-${String(index)}.ts`, LIST]),
    );
    const problems = await withTree(files, checkStructure);
    expect(problems.join('\n')).toContain('src/components holds 13 files');
  });

  it('refuses a subfolder of fewer than 3 files', async () => {
    const problems = await withTree({ 'src/components/fields/one.tsx': PAGE }, checkStructure);
    expect(problems.join('\n')).toContain('src/components/fields holds 1 files, at least 3 needed');
  });

  it('refuses a file named for its folder', async () => {
    const problems = await withTree({ 'src/components/components.tsx': PAGE }, checkStructure);
    expect(problems.join('\n')).toContain('src/components/components.tsx repeats its folder name');
  });
});

describe('the boundaries check refuses a bad tree', { timeout: 120_000 }, () => {
  it('refuses an import cycle', async () => {
    const result = await withTree(
      {
        'src/components/a.ts':
          "import { b } from './b';\nexport const a = (): number => b() + 1;\n",
        'src/components/b.ts': "import { a } from './a';\nexport const b = (): number => a();\n",
      },
      (root) => runNode(DEPCRUISE, ['--config', '.dependency-cruiser.cjs', 'src'], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toContain('no-circular');
  });

  it('refuses a section that imports another section', async () => {
    const result = await withTree(
      {
        'src/sections/clients/list.ts':
          "import { columns } from '../users/list';\nexport const list = columns;\n",
        'src/sections/users/list.ts': LIST,
      },
      (root) => runNode(DEPCRUISE, ['--config', '.dependency-cruiser.cjs', 'src'], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toContain('clients-imports-no-other-section');
  });

  it('refuses a component that imports a section', async () => {
    const result = await withTree(
      {
        'src/components/box.ts':
          "import { columns } from '../sections/users/list';\nexport const box = columns;\n",
        'src/sections/users/list.ts': LIST,
      },
      (root) => runNode(DEPCRUISE, ['--config', '.dependency-cruiser.cjs', 'src'], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toContain('components-never-import-sections-or-app');
  });

  it('refuses a client that imports a component', async () => {
    const result = await withTree(
      {
        'src/api/client.ts':
          "import { box } from '../components/box';\nexport const client = box;\n",
        'src/components/box.ts': LIST,
      },
      (root) => runNode(DEPCRUISE, ['--config', '.dependency-cruiser.cjs', 'src'], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toContain('api-and-lang-never-import-app-sections-or-components');
  });

  it('refuses product code that imports a test', async () => {
    const result = await withTree(
      {
        'src/components/box.ts':
          "import { fixture } from '../../test/fixture';\nexport const box = fixture;\n",
        'test/fixture.ts': LIST,
      },
      (root) => runNode(DEPCRUISE, ['--config', '.dependency-cruiser.cjs', 'src', 'test'], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toContain('product-never-imports-tests-or-scripts');
  });
});

describe('the unused check refuses an unused export', { timeout: 120_000 }, () => {
  it('refuses an export that nothing uses', async () => {
    const result = await withTree(
      {
        'src/app/page.tsx':
          "import { used } from '../components/box';\nexport default function Page() {\n  return used;\n}\n",
        'src/components/box.ts': 'export const used = 1;\nexport const unused = 2;\n',
      },
      (root) => runNode(KNIP, [], root),
    );
    expect(result.code).not.toBe(0);
    expect(result.output).toContain('box.ts');
    expect(result.output).toContain('unused');
  });
});
