import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Reads an area's recording files: its target marker, and the scenarios its scenarios file exports.
// An area with no files has no marker and no scenarios.

/**
 * @param {string} root the repository's root
 * @param {string} area
 * @returns {Promise<{ marker: string | undefined, scenarios: object[] }>}
 */
export async function loadArea(root, area) {
  const dir = join(root, 'parity', 'screens', area);
  const markerFile = join(dir, 'target');
  const scenariosFile = join(dir, 'scenarios.mjs');
  const marker = existsSync(markerFile) ? readFileSync(markerFile, 'utf8').trim() : undefined;
  const scenarios = existsSync(scenariosFile)
    ? (await import(pathToFileURL(scenariosFile).href)).default
    : [];
  return { marker, scenarios };
}
