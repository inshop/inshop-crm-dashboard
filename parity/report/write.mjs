import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join, parse } from 'node:path';
import { judgeArea } from './compare.mjs';
import { parseList } from './coverage.mjs';
import { renderPage } from './page.mjs';
import { pixelShare } from './pixels.mjs';

// Writes the parity report of the areas to index.html, with the screenshots beside it. It reads
// no environment and no clock: the caller gives each target's commit and time.

/**
 * @typedef {{area: string, listFile: string, legacyDir: string, replayDir: string}} AreaInput
 * @typedef {{commit: string, time: string}} Target
 * @typedef {{areas: AreaInput[], targets: {legacy: Target, replay: Target}, outDir: string}} ReportInput
 * @typedef {{records: Map<string, import('./compare.mjs').RecordData>, shots: Map<string, string>}} Folder
 */

// Judges each area and writes the page. The exit code is 1 when an area fails, and the pixel share
// never changes it.
/**
 * @param {ReportInput} input
 * @returns {number}
 */
export function writeReport({ areas, targets, outDir }) {
  mkdirSync(outDir, { recursive: true });
  const judged = areas.map((area) => judgeAreaFiles(area, outDir));
  writeFileSync(join(outDir, 'index.html'), renderPage({ targets, areas: judged }));
  return judged.some((area) => area.failed) ? 1 : 0;
}

// Reads one area's list and folders, judges it, and copies its screenshots beside the page.
/**
 * @param {AreaInput} input
 * @param {string} outDir
 * @returns {import('./page.mjs').PageArea}
 */
function judgeAreaFiles(input, outDir) {
  const list = parseList(input.area, readFileSync(input.listFile, 'utf8'));
  const legacy = readFolder(input.legacyDir);
  const replay = readFolder(input.replayDir);
  const judged = judgeArea(list, legacy.records, replay.records);
  const rows = judged.rows.map((row) => ({
    ...row,
    widths: row.widths.map((width) =>
      widthWithShots(input.area, `${row.id}.${width.width}`, width, { legacy, replay }, outDir),
    ),
  }));
  return {
    area: input.area,
    rows,
    errors: judged.errors,
    failed: judged.failed,
    breaks: judged.breaks,
  };
}

// Adds the screenshots of one width to its judgement: their links, and the pixel share when both exist.
/**
 * @param {string} area
 * @param {string} key
 * @param {import('./compare.mjs').WidthJudgement} width
 * @param {{legacy: Folder, replay: Folder}} folders
 * @param {string} outDir
 * @returns {import('./page.mjs').PageWidth}
 */
function widthWithShots(area, key, width, folders, outDir) {
  const legacyFile = folders.legacy.shots.get(key);
  const replayFile = folders.replay.shots.get(key);
  const share =
    legacyFile !== undefined && replayFile !== undefined
      ? pixelShare(readFileSync(legacyFile), readFileSync(replayFile))
      : undefined;
  return {
    ...width,
    share,
    legacyShot: shotLink(area, 'legacy', key, folders.legacy.shots, outDir),
    replayShot: shotLink(area, 'replay', key, folders.replay.shots, outDir),
  };
}

// Copies one screenshot to the page's folder and returns its path relative to the page.
/**
 * @param {string} area
 * @param {'legacy' | 'replay'} side
 * @param {string} key
 * @param {Map<string, string>} shots
 * @param {string} outDir
 * @returns {string | undefined}
 */
function shotLink(area, side, key, shots, outDir) {
  const source = shots.get(key);
  if (source === undefined) {
    return undefined;
  }
  const folder = join(outDir, area, side);
  mkdirSync(folder, { recursive: true });
  copyFileSync(source, join(folder, `${key}.png`));
  return `${area}/${side}/${key}.png`;
}

// Reads a folder of records and screenshots. A missing folder is empty.
/**
 * @param {string} dir
 * @returns {Folder}
 */
export function readFolder(dir) {
  /** @type {Folder} */
  const folder = { records: new Map(), shots: new Map() };
  for (const file of existsSync(dir) ? readdirSync(dir) : []) {
    const { name, ext } = parse(file);
    if (ext === '.json') {
      folder.records.set(name, JSON.parse(readFileSync(join(dir, file), 'utf8')));
    } else if (ext === '.png') {
      folder.shots.set(name, join(dir, file));
    }
  }
  return folder;
}
