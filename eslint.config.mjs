import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const MAX_LINES = 400;
const MAX_COMPLEXITY = 20;

// The route that holds the session token and forwards /api is the only place that reads
// the settings. The generated client in src/api/ is the only other place that calls the API.
const ROUTE = 'src/app/api/\\[...path\\]/route.ts';
const CLIENT = 'src/api/**/*.{js,jsx,ts,tsx}';
const SOURCE = 'src/**/*.{js,jsx,ts,tsx}';

const CHILD_PROCESS = /^(node:)?child_process$/;
const EXEC_MESSAGE =
  'Run a command with execFile or spawn and an argument list, never exec or execSync.';
const MODULE_MESSAGE = 'Import the functions of child_process by name, never the module object.';

// Dangerous uses, banned in every linted file.
const DANGEROUS_USES = [
  {
    selector: 'CallExpression[callee.name=/^exec(Sync)?$/]',
    message: EXEC_MESSAGE,
  },
  {
    // A shell string may not reach exec or execSync through an alias, a string name or a re-export.
    selector: `ImportDeclaration[source.value=${CHILD_PROCESS}] > ImportSpecifier:matches([imported.name=/^(exec|execSync|default)$/], [imported.value=/^(exec|execSync|default)$/])`,
    message: EXEC_MESSAGE,
  },
  {
    selector: `ExportNamedDeclaration[source.value=${CHILD_PROCESS}] > ExportSpecifier:matches([local.name=/^(exec|execSync|default)$/], [local.value=/^(exec|execSync|default)$/], [exported.name=/^(exec|execSync|default)$/], [exported.value=/^(exec|execSync|default)$/])`,
    message: EXEC_MESSAGE,
  },
  {
    selector: `ExportAllDeclaration[source.value=${CHILD_PROCESS}]`,
    message: MODULE_MESSAGE,
  },
  {
    // Covers require and a createRequire result under any name.
    selector: `CallExpression > Literal[value=${CHILD_PROCESS}]`,
    message: MODULE_MESSAGE,
  },
  {
    selector: "Property[key.name='shell'][value.raw='true']",
    message: 'Do not run a command through a shell.',
  },
  {
    selector: `ImportDeclaration[source.value=${CHILD_PROCESS}] > ImportNamespaceSpecifier`,
    message: MODULE_MESSAGE,
  },
  {
    selector: `ImportDeclaration[source.value=${CHILD_PROCESS}] > ImportDefaultSpecifier`,
    message: MODULE_MESSAGE,
  },
  {
    selector: `ImportExpression[source.value=${CHILD_PROCESS}]`,
    message: MODULE_MESSAGE,
  },
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message: 'Do not set HTML from a string; draw the values as text.',
  },
];

const ENV_MESSAGE = 'Read the settings only in the route file, src/app/api/[...path]/route.ts.';
const FETCH_MESSAGE =
  'Call the API only through the route file or the generated client in src/api/.';

// The settings are read with process.env, written with a dot or a string key.
const ENV_USES = [
  {
    selector: "MemberExpression[object.name='process'][property.name='env']",
    message: ENV_MESSAGE,
  },
  {
    selector: "MemberExpression[object.name='process'][property.value='env']",
    message: ENV_MESSAGE,
  },
];

// The API is called with fetch, a global of the window, or a method of one of those.
const FETCH_USES = [
  {
    selector: "CallExpression[callee.name='fetch']",
    message: FETCH_MESSAGE,
  },
  {
    selector: `CallExpression[callee.object.name=/^(window|globalThis|self)$/][callee.property.name='fetch']`,
    message: FETCH_MESSAGE,
  },
  {
    selector: `CallExpression[callee.object.name=/^(window|globalThis|self)$/][callee.property.value='fetch']`,
    message: FETCH_MESSAGE,
  },
];

export default tseslint.config(
  { ignores: ['.next/**', 'coverage/**', '.proof-tmp/**', 'next-env.d.ts'] },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  { files: ['**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
  { files: ['**/*.{ts,tsx}'], ...nextPlugin.configs['core-web-vitals'] },
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.cjs'],
    languageOptions: { globals: globals.node, sourceType: 'commonjs' },
  },
  {
    files: ['**/*.jsx'],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  },
  {
    files: ['**/*.{js,jsx,ts,tsx,mjs,cjs}'],
    rules: {
      'max-lines': ['error', { max: MAX_LINES, skipBlankLines: true, skipComments: true }],
      complexity: ['error', MAX_COMPLEXITY],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-restricted-syntax': ['error', ...DANGEROUS_USES],
    },
  },
  {
    files: [SOURCE],
    rules: { 'no-console': 'error' },
  },
  {
    // The settings and the API are reached only through the route and the client.
    files: [SOURCE],
    ignores: [ROUTE, CLIENT],
    rules: {
      'no-restricted-syntax': ['error', ...DANGEROUS_USES, ...ENV_USES, ...FETCH_USES],
    },
  },
  {
    files: [CLIENT],
    rules: {
      'no-restricted-syntax': ['error', ...DANGEROUS_USES, ...ENV_USES],
    },
  },
);
