import { OUTCOMES, RULES } from './compare.mjs';
import { KINDS, STATUSES } from './coverage.mjs';
import { SCRIPT, STYLE } from './page-assets.mjs';

// The one static parity report page. Every recorded value is escaped before it is written.

/**
 * @typedef {import('./compare.mjs').RecordData} RecordData
 * @typedef {import('./compare.mjs').WidthJudgement & {share?: number, legacyShot?: string, replayShot?: string}} PageWidth
 * @typedef {import('./compare.mjs').JudgedRow & {widths: PageWidth[]}} PageRow
 * @typedef {{commit: string, time: string}} Target
 * @typedef {{area: string, rows: PageRow[], errors: string[], failed: boolean, breaks: import('./compare.mjs').JudgedBreak[]}} PageArea
 * @typedef {{targets: {legacy: Target, replay: Target}, areas: PageArea[]}} PageReport
 */

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const NOT_PROVEN = [
  'how the real outside services behave beyond what their stubs answered',
  'a migration of real data, unless the person gave an anonymised copy',
  'mail delivery',
  'load',
];

// Escapes a value for HTML text and attributes.
/**
 * @param {unknown} value
 * @returns {string}
 */
function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ENTITIES[ch] ?? ch);
}

// Renders the whole page: the verdict first, then the sections, then one list of all rows.
/**
 * @param {PageReport} report
 * @returns {string}
 */
export function renderPage(report) {
  const rows = report.areas.flatMap((area) => area.rows);
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Parity report</title>',
    `<style>${STYLE}</style>`,
    '</head>',
    '<body>',
    '<h1>Parity report</h1>',
    verdict(report, rows),
    statusTable(rows),
    resultTable(rows),
    section(
      'Named differences',
      table(
        ['Row', 'Behaviour', 'Requirement and kind', 'Outcome'],
        rows
          .filter((row) => row.status === 'named difference')
          .map((row) => [row.id, row.behavior, row.note, row.outcome]),
      ),
    ),
    breaksSection(report.areas),
    section(
      'Absent and not provable rows',
      table(
        ['Row', 'Behaviour', 'Status', 'Reason'],
        rows
          .filter((row) => row.status === 'absent' || row.status === 'not provable')
          .map((row) => [row.id, row.behavior, row.status, row.note]),
      ),
    ),
    targetsSection(report.targets),
    normaliserSection(rows),
    restsOnSection(report, rows),
    section(
      'Area errors',
      list(report.areas.flatMap((area) => area.errors.map((error) => `${area.area}: ${error}`))),
    ),
    rowsSection(report.areas),
    `<script>${SCRIPT}</script>`,
    '</body>',
    '</html>',
  ].join('\n');
}

// The verdict in numbers, and whether the check passes.
/**
 * @param {PageReport} report
 * @param {PageRow[]} rows
 * @returns {string}
 */
function verdict(report, rows) {
  const breaks = report.areas.flatMap((area) => area.breaks);
  const noticed = breaks.filter((item) => item.noticed).length;
  const broken = countOf(rows, ['differs', 'missing', 'unsteady']);
  const failed = report.areas.some((area) => area.failed);
  return section(
    'Verdict',
    [
      `<p class="verdict">${broken} broken, ${countOf(rows, ['holds'])} holding, ${countOf(rows, ['named difference'])} named differences, ${countOf(rows, ['unrecorded', 'absent', 'not provable'])} not proven.</p>`,
      `<p>${breaks.length} breaks listed, ${noticed} noticed, ${breaks.length - noticed} not noticed.</p>`,
      `<p>The check ${failed ? 'fails' : 'passes'} (exit code ${failed ? 1 : 0}).</p>`,
    ].join(''),
  );
}

/**
 * @param {PageRow[]} rows
 * @returns {string}
 */
function statusTable(rows) {
  return section(
    'Rows by status',
    table(
      ['Status', 'Rows'],
      STATUSES.map((status) => [status, rows.filter((row) => row.status === status).length]),
    ),
  );
}

/**
 * @param {PageRow[]} rows
 * @returns {string}
 */
function resultTable(rows) {
  return section(
    'Rows by result',
    table(
      ['Result', 'Rows'],
      OUTCOMES.map((outcome) => [outcome, rows.filter((row) => row.outcome === outcome).length]),
    ),
  );
}

/**
 * @param {PageReport['areas']} areas
 * @returns {string}
 */
function breaksSection(areas) {
  const breaks = areas.flatMap((area) => area.breaks.map((item) => ({ ...item, area: area.area })));
  const perKind = KINDS.map((kind) => {
    const list = breaks.filter((item) => item.kind === kind);
    return [kind, list.length, list.filter((item) => item.noticed).length];
  });
  return section(
    'Breaks per kind',
    table(['Kind', 'Listed', 'Noticed'], perKind) +
      table(
        ['Area', 'Break', 'Kind', 'Noticed by', 'Reason'],
        breaks.map((item) => [
          item.area,
          item.name,
          item.kind,
          item.noticedBy.join(', '),
          item.reason,
        ]),
      ),
  );
}

/**
 * @param {{legacy: Target, replay: Target}} targets
 * @returns {string}
 */
function targetsSection(targets) {
  return section(
    'Targets',
    table(
      ['Target', 'Commit', 'Time'],
      [
        ['Legacy', targets.legacy.commit, targets.legacy.time],
        ['Replay', targets.replay.commit, targets.replay.time],
      ],
    ),
  );
}

// The normaliser's rules, with the values each replaced on each target. A different count is a difference.
/**
 * @param {PageRow[]} rows
 * @returns {string}
 */
function normaliserSection(rows) {
  const lines = RULES.map(({ name }) => {
    const legacy = sumReplaced(rows, 'legacy', name);
    const replay = sumReplaced(rows, 'replay', name);
    return [
      name,
      `body fields whose name contains "${name}"`,
      legacy,
      replay,
      legacy === replay ? 'equal' : 'difference',
    ];
  });
  return section(
    'Normaliser',
    table(['Rule', 'Field', 'Legacy replaced', 'Replay replaced', 'Counts'], lines),
  );
}

// What the report rests on, and what it does not prove.
/**
 * @param {PageReport} report
 * @param {PageRow[]} rows
 * @returns {string}
 */
function restsOnSection(report, rows) {
  const breaks = report.areas.flatMap((area) => area.breaks);
  const noticed = breaks.filter((item) => item.noticed).length;
  return section(
    'What it rests on',
    [
      list([
        `${rows.length} rows in the list.`,
        `${countOf(rows, ['holds'])} rows whose records were replayed and hold.`,
        `${noticed} breaks noticed by records of the legacy.`,
        'What is in neither the list nor the breaks is not proven.',
      ]),
      '<h3>What it does not prove</h3>',
      list(NOT_PROVEN),
    ].join(''),
  );
}

// The list of all rows, with the search, the filters and Only problems.
/**
 * @param {PageArea[]} areas
 * @returns {string}
 */
function rowsSection(areas) {
  const controls = [
    '<div class="controls">',
    '<input id="filter-search" type="search" placeholder="Search">',
    `<label>Area <select id="filter-area"><option value="">All</option>${areas.map((area) => `<option value="${esc(area.area)}">${esc(area.area)}</option>`).join('')}</select></label>`,
    `<label>Status <select id="filter-status"><option value="">All</option>${STATUSES.map((status) => `<option value="${esc(status)}">${esc(status)}</option>`).join('')}</select></label>`,
    '<label><input id="filter-problem" type="checkbox"> Only problems</label>',
    '</div>',
  ].join('');
  const details = areas.flatMap((area) => area.rows.map((row) => rowDetails(area.area, row)));
  return section('All rows', controls + details.join('\n'));
}

// One row, opened: its problems, then each width with the two sides and the screenshots.
/**
 * @param {string} area
 * @param {PageRow} row
 * @returns {string}
 */
function rowDetails(area, row) {
  const problems = row.problems.length > 0 ? list(row.problems, 'problem') : '';
  return [
    `<details id="${esc(row.id)}" data-area="${esc(area)}" data-status="${esc(row.status)}" data-problem="${row.problems.length > 0}">`,
    `<summary><strong>${esc(row.id)}</strong> ${esc(row.behavior)} <span class="muted">${esc(row.outcome)}</span></summary>`,
    `<p>${esc(row.route)} · ${esc(row.status)} · ${esc(row.note)}</p>`,
    problems,
    row.widths.map(widthBlock).join(''),
    '</details>',
  ].join('\n');
}

/**
 * @param {PageWidth} width
 * @returns {string}
 */
function widthBlock(width) {
  const share =
    width.share === undefined
      ? 'no screenshot share'
      : `${(width.share * 100).toFixed(2)}% of pixels differ`;
  return [
    `<h4>${width.width} px · ${share}</h4>`,
    '<div class="sides">',
    side('Legacy', width.legacy, width.diff, 'legacy'),
    side('Replay', width.replay, width.diff, 'replay'),
    '</div>',
    '<div class="shots">',
    shot('Legacy', width.legacyShot),
    shot('Replay', width.replayShot),
    '</div>',
  ].join('');
}

// One side of a width: its title, texts, requests and behaviour, with the differing entries marked.
/**
 * @param {string} label
 * @param {RecordData | undefined} record
 * @param {import('./compare.mjs').Comparison | undefined} diff
 * @param {'legacy' | 'replay'} key
 * @returns {string}
 */
function side(label, record, diff, key) {
  if (record === undefined) {
    return `<section><h5>${label}</h5><p class="muted">No record.</p></section>`;
  }
  const title = entry(esc(record.title), diff?.title[key][0]);
  const texts = record.texts.map((line, i) => entry(esc(line), diff?.texts[key][i]));
  const requests = record.requests.map((item, i) =>
    entry(
      `${esc(item.method)} ${esc(item.path)} → ${esc(item.status)}<pre>${esc(bodyText(item.body))}</pre>`,
      diff?.requests[key][i],
    ),
  );
  const behaviour = record.behaviour.map((item, i) =>
    entry(`${esc(item.step)}: ${esc(item.path)}`, diff?.behaviour[key][i]),
  );
  return [
    `<section><h5>${label}</h5>`,
    '<h6>Title</h6>',
    `<ol>${title}</ol>`,
    '<h6>Texts</h6>',
    `<ol>${texts.join('')}</ol>`,
    '<h6>Requests</h6>',
    `<ul>${requests.join('')}</ul>`,
    '<h6>Behaviour</h6>',
    `<ol>${behaviour.join('')}</ol>`,
    '</section>',
  ].join('');
}

/**
 * @param {string} label
 * @param {string | undefined} src
 * @returns {string}
 */
function shot(label, src) {
  if (src === undefined) {
    return `<p class="muted">No screenshot for ${esc(label)}.</p>`;
  }
  return `<figure><figcaption>${label}</figcaption><img src="${esc(src)}" alt="${esc(label)} screenshot"></figure>`;
}

/**
 * @param {string} html
 * @param {boolean | undefined} marked
 * @returns {string}
 */
function entry(html, marked) {
  return marked
    ? `<li class="diff"><span class="flag">differs</span>${html}</li>`
    : `<li>${html}</li>`;
}

/**
 * @param {unknown} body
 * @returns {string}
 */
function bodyText(body) {
  if (body === undefined) {
    return '';
  }
  return typeof body === 'string' ? body : JSON.stringify(body);
}

/**
 * @param {PageRow[]} rows
 * @param {'legacy' | 'replay'} side
 * @param {string} rule
 * @returns {number}
 */
function sumReplaced(rows, side, rule) {
  return rows
    .flatMap((row) => row.widths)
    .reduce((total, width) => total + (width[side]?.replaced[rule] ?? 0), 0);
}

/**
 * @param {PageRow[]} rows
 * @param {string[]} outcomes
 * @returns {number}
 */
function countOf(rows, outcomes) {
  return rows.filter((row) => outcomes.includes(row.outcome)).length;
}

/**
 * @param {string} title
 * @param {string} body
 * @returns {string}
 */
function section(title, body) {
  return `<h2>${esc(title)}</h2>\n${body}`;
}

/**
 * @param {string[]} headers
 * @param {unknown[][]} lines
 * @returns {string}
 */
function table(headers, lines) {
  if (lines.length === 0) {
    return '<p class="muted">None.</p>';
  }
  const head = `<tr>${headers.map((header) => `<th>${esc(header)}</th>`).join('')}</tr>`;
  const body = lines.map(
    (line) => `<tr>${line.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`,
  );
  return `<table>${head}${body.join('')}</table>`;
}

/**
 * @param {string[]} items
 * @param {string} [className]
 * @returns {string}
 */
function list(items, className) {
  if (items.length === 0) {
    return '<p class="muted">None.</p>';
  }
  const attribute = className === undefined ? '' : ` class="${className}"`;
  return `<ul${attribute}>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
}
