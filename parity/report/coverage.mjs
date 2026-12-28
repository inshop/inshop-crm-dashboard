// The coverage list of an area (docs/parity/screens/<area>.md): one row table, and an optional
// break table. Each table is a Markdown table whose header is one of the two headers below.
const ROW_HEADER = 'id|behavior|old route|status|note';
const BREAK_HEADER = 'break|kind|noticed by|reason';
const ROW_CELLS = 5;
export const STATUSES = [
  'pending',
  'covered',
  'unsteady',
  'absent',
  'not provable',
  'named difference',
];
const NEEDS_NOTE = ['absent', 'not provable', 'named difference'];
export const KINDS = ['condition', 'value', 'effect'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEPARATOR = /^:?-+:?$/;
// A pipe that a cell holds on purpose is written \| and does not end the cell.
const UNESCAPED_PIPE = /(?<!\\)\|/;

/**
 * @typedef {{id: string, behavior: string, route: string, status: string, note: string}} Row
 * @typedef {{name: string, kind: string, noticedBy: string[], reason: string}} Break
 * @typedef {{rows: Row[], breaks: Break[], errors: string[]}} ParsedList
 */

// Parses the coverage list of an area. Errors are returned, not thrown, so the report shows them.
/**
 * @param {string} area
 * @param {string} markdown
 * @returns {ParsedList}
 */
export function parseList(area, markdown) {
  const tables = tablesOf(markdown);
  const errors = [];
  if (!tables.some((table) => table.header === ROW_HEADER)) {
    errors.push('no row table');
  }
  const rows = [];
  for (const cells of rowsWithHeader(tables, ROW_HEADER)) {
    if (cells.length !== ROW_CELLS) {
      errors.push(`a row has ${cells.length} cells, not ${ROW_CELLS}`);
    }
    const [id = '', behavior = '', route = '', status = '', note = ''] = cells;
    rows.push({ id, behavior, route, status, note });
  }
  const breaks = rowsWithHeader(tables, BREAK_HEADER).map(
    ([name = '', kind = '', noticed = '', reason = '']) => ({
      name,
      kind,
      noticedBy: noticed
        .split(',')
        .map((id) => id.trim())
        .filter((id) => id !== ''),
      reason,
    }),
  );
  return {
    rows,
    breaks,
    errors: [...errors, ...rowErrors(area, rows), ...breakErrors(breaks)],
  };
}

// Checks each row: its id, its status and its note.
/**
 * @param {string} area
 * @param {Row[]} rows
 * @returns {string[]}
 */
function rowErrors(area, rows) {
  const ids = new Set();
  const errors = [];
  for (const row of rows) {
    if (ids.has(row.id)) {
      errors.push(`duplicate id ${row.id}`);
    }
    ids.add(row.id);
    if (!SLUG.test(row.id) || !row.id.startsWith(`${area}-`)) {
      errors.push(`id ${row.id} is not a slug that starts with ${area}-`);
    }
    if (!STATUSES.includes(row.status)) {
      errors.push(`row ${row.id} has status "${row.status}", which is not a status`);
    }
    if (NEEDS_NOTE.includes(row.status) && row.note === '') {
      errors.push(`row ${row.id} is ${row.status} and has no note`);
    }
  }
  return errors;
}

// Checks each break's kind.
/**
 * @param {Break[]} breaks
 * @returns {string[]}
 */
function breakErrors(breaks) {
  return breaks
    .filter((item) => !KINDS.includes(item.kind))
    .map((item) => `break ${item.name} has kind "${item.kind}", which is not a kind`);
}

// Reads every table of the Markdown as its header and its body rows. A separator line is skipped.
/**
 * @param {string} markdown
 * @returns {{header: string, rows: string[][]}[]}
 */
function tablesOf(markdown) {
  const tables = [];
  let block = [];
  for (const line of [...markdown.split('\n'), '']) {
    if (line.trim().startsWith('|')) {
      block.push(cellsOf(line));
    } else if (block.length > 0) {
      tables.push(block.filter((cells) => !cells.every((cell) => SEPARATOR.test(cell))));
      block = [];
    }
  }
  return tables
    .filter((rows) => rows.length > 0)
    .map(([header = [], ...rows]) => ({ header: header.join('|'), rows }));
}

// Splits one table line into its cells, and unescapes the pipes a cell holds.
/**
 * @param {string} line
 * @returns {string[]}
 */
function cellsOf(line) {
  return line
    .trim()
    .split(UNESCAPED_PIPE)
    .slice(1, -1)
    .map((cell) => cell.trim().replaceAll('\\|', '|'));
}

// The body rows of every table with the given header.
/**
 * @param {{header: string, rows: string[][]}[]} tables
 * @param {string} header
 * @returns {string[][]}
 */
function rowsWithHeader(tables, header) {
  return tables.filter((table) => table.header === header).flatMap((table) => table.rows);
}
