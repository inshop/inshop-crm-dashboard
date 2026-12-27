import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The names ARCHITECTURE.md states for the code by folder: the folders under src/ and the
// section areas. The checks read them here, so they hold what the map says.
export function readMap(root) {
  const text = readFileSync(join(root, 'ARCHITECTURE.md'), 'utf8');
  const part = sectionOf(text, '## Part 2: code by folder');
  return {
    folders: [...part.matchAll(/^- `src\/([a-z]+)\/`/gm)].map((match) => match[1]),
    areas: readAreas(part),
  };
}

// The text under a heading, up to the next heading of level two or three.
function sectionOf(text, heading) {
  const start = text.indexOf(`\n${heading}\n`);
  if (start === -1) {
    return '';
  }
  const rest = text.slice(start + heading.length + 2);
  const end = rest.search(/\n#{2,3} /);
  return end === -1 ? rest : rest.slice(0, end);
}

// The backticked names in the line of the src/sections/<area>/ folder: its areas.
function readAreas(part) {
  const line = part.split('\n').find((text) => text.startsWith('- `src/sections/<area>/`')) ?? '';
  return [...new Set([...line.matchAll(/`([a-z-]+)`/g)].map((match) => match[1]))];
}
