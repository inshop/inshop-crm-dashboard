// The import rules of the map. The section areas come from ARCHITECTURE.md, so the rules
// and the map cannot disagree.
const { readMap } = require('./scripts/checks/map.mjs');

const { areas } = readMap(__dirname);

const sectionRules = areas.map((area) => ({
  name: `${area}-imports-no-other-section`,
  severity: 'error',
  comment: `The ${area} section imports no other section.`,
  from: { path: `^src/sections/${area}/` },
  to: { path: '^src/sections/', pathNot: `^src/sections/${area}/` },
}));

module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'No import cycles.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'components-never-import-sections-or-app',
      severity: 'error',
      comment: 'The shared components import no section and no page.',
      from: { path: '^src/components/' },
      to: { path: '^src/(sections|app)/' },
    },
    {
      name: 'api-and-lang-never-import-app-sections-or-components',
      severity: 'error',
      comment: 'The client and the language file import no page, section or component.',
      from: { path: '^src/(api|lang)/' },
      to: { path: '^src/(app|sections|components)/' },
    },
    {
      name: 'product-never-imports-tests-or-scripts',
      severity: 'error',
      comment: 'Product code never imports test or script code.',
      from: { path: '^src/' },
      to: { path: '^(test|scripts)/' },
    },
    ...sectionRules,
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    moduleSystems: ['es6', 'cjs'],
    tsPreCompilationDeps: true,
  },
};
