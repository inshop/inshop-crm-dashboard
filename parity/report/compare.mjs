// The comparison of the records of the two targets, and the judgement of an area's rows. The
// recorder calls normalise before it writes a record, so both targets are written the same way.

// The widths every row is recorded at. A covered or named difference row needs a legacy record at each.
export const WIDTHS = [1440, 390];
export const RULES = [
  { name: 'password', pattern: /password/i },
  { name: 'token', pattern: /token/i },
];
const NEEDS_LEGACY = ['covered', 'named difference'];
export const OUTCOMES = [
  'holds',
  'differs',
  'named difference',
  'missing',
  'unsteady',
  'absent',
  'not provable',
  'unrecorded',
];
const KEY = /^(.+)\.(\d+)$/;

/**
 * @typedef {'password' | 'token'} RuleName
 * @typedef {{method: string, path: string, body?: unknown, status: number}} RequestEntry
 * @typedef {{step: number, path: string}} BehaviourEntry
 * @typedef {{id: string, width: number, title: string, texts: string[], requests: RequestEntry[], behaviour: BehaviourEntry[], replaced: Record<RuleName, number>}} RecordData
 * @typedef {{differs: boolean, title: Marks, texts: Marks, requests: Marks, behaviour: Marks, replaced: boolean}} Comparison
 * @typedef {{legacy: boolean[], replay: boolean[]}} Marks
 */

// The one normaliser. It returns a copy of the record in which each non-empty value of a body field
// whose name contains password or token is replaced by a numbered placeholder, and it counts them.
// Equal values share a number. The numbers follow the requests in method and path order, so the
// order the requests came in does not change the result.
/**
 * @param {RecordData} record
 * @returns {RecordData}
 */
export function normalise(record) {
  /** @type {Record<RuleName, Map<string, number>>} */
  const numbers = { password: new Map(), token: new Map() };
  /** @type {Record<RuleName, number>} */
  const counts = { password: 0, token: 0 };
  /** @param {RuleName} rule @param {string} text */
  const hit = (rule, text) => {
    counts[rule] += 1;
    const seen = numbers[rule];
    if (!seen.has(text)) {
      seen.set(text, seen.size + 1);
    }
    return `<${rule}:${seen.get(text)}>`;
  };
  /** @type {RequestEntry[]} */
  const requests = new Array(record.requests.length);
  for (const index of requestOrder(record.requests)) {
    const request = record.requests[index];
    requests[index] = { ...request, body: scrubBody(request.body, hit) };
  }
  return { ...record, requests, replaced: { ...counts } };
}

// The indexes of the requests, in the order of their method and path, then of their content with
// the secret values masked. A random secret never decides the order, so the numbers do not change
// from one run to the next.
/**
 * @param {RequestEntry[]} requests
 * @returns {number[]}
 */
function requestOrder(requests) {
  const mask = (/** @type {RuleName} */ rule) => `<${rule}>`;
  return requests
    .map((request, index) => ({
      index,
      key: `${request.method} ${request.path} ${canonical({ ...request, body: scrubBody(request.body, mask) })}`,
    }))
    .sort((a, b) => (a.key < b.key ? -1 : Number(a.key > b.key)))
    .map((item) => item.index);
}

// Replaces the secret values of a body, whatever its kind: an object, an array, a JSON string or a
// form-encoded string. A body keeps its kind.
/**
 * @param {unknown} body
 * @param {(rule: RuleName, text: string) => string} hit
 * @returns {unknown}
 */
function scrubBody(body, hit) {
  if (typeof body !== 'string') {
    return scrub(body, undefined, hit);
  }
  const json = parseJson(body);
  if (json !== null && typeof json === 'object') {
    return JSON.stringify(scrub(json, undefined, hit));
  }
  return scrubForm(body, hit);
}

// Replaces the secret fields of a form-encoded body. A body with no such field is returned as it was.
/**
 * @param {string} text
 * @param {(rule: RuleName, text: string) => string} hit
 * @returns {string}
 */
function scrubForm(text, hit) {
  const pairs = [...new URLSearchParams(text)];
  if (!pairs.some(([key]) => ruleOf(key) !== undefined)) {
    return text;
  }
  return new URLSearchParams(
    pairs.map(([key, value]) => [key, String(scrub(value, key, hit))]),
  ).toString();
}

// Walks a value at any depth. A string under a matching field name is replaced. A field whose own
// name does not match passes the name it was under, so a string inside a password object is replaced.
/**
 * @param {unknown} value
 * @param {string | undefined} name
 * @param {(rule: RuleName, text: string) => string} hit
 * @returns {unknown}
 */
function scrub(value, name, hit) {
  if (Array.isArray(value)) {
    return value.map((item) => scrub(item, name, hit));
  }
  if (value !== null && typeof value === 'object') {
    const fields = /** @type {Record<string, unknown>} */ (value);
    return Object.fromEntries(
      Object.entries(fields).map(([key, item]) => [
        key,
        scrub(item, ruleOf(key) === undefined ? name : key, hit),
      ]),
    );
  }
  const rule = ruleOf(name);
  return typeof value === 'string' && rule !== undefined && value !== '' ? hit(rule, value) : value;
}

// The rule a field name falls under, or undefined when none does.
/**
 * @param {string | undefined} name
 * @returns {RuleName | undefined}
 */
function ruleOf(name) {
  if (name === undefined) {
    return undefined;
  }
  return RULES.find((rule) => rule.pattern.test(name))?.name;
}

/**
 * @param {string} text
 * @returns {unknown}
 */
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// Compares two records of one row and one width. A true mark is a difference of that entry. The title is
// one line of the comparison, so a changed title marks the title and nothing else.
/**
 * @param {RecordData} legacy
 * @param {RecordData} replay
 * @returns {Comparison}
 */
export function compareRecords(legacy, replay) {
  const title = diffSequence([legacy.title], [replay.title]);
  const texts = diffSequence(legacy.texts, replay.texts);
  const requests = matchRequests(legacy.requests, replay.requests);
  const behaviour = diffSequence(legacy.behaviour.map(canonical), replay.behaviour.map(canonical));
  const replaced =
    legacy.replaced.password !== replay.replaced.password ||
    legacy.replaced.token !== replay.replaced.token;
  const marked = [title, texts, requests, behaviour].some((marks) =>
    [...marks.legacy, ...marks.replay].includes(true),
  );
  return { differs: replaced || marked, title, texts, requests, behaviour, replaced };
}

// Requests are compared as a multiset, so their order does not matter.
/**
 * @param {RequestEntry[]} legacy
 * @param {RequestEntry[]} replay
 * @returns {Marks}
 */
function matchRequests(legacy, replay) {
  const legacyKeys = legacy.map(canonical);
  const replayKeys = replay.map(canonical);
  return { legacy: unmatched(legacyKeys, replayKeys), replay: unmatched(replayKeys, legacyKeys) };
}

// Marks each key of one side that the other side has no equal key left for.
/**
 * @param {string[]} own
 * @param {string[]} other
 * @returns {boolean[]}
 */
function unmatched(own, other) {
  const counts = new Map();
  for (const key of other) {
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return own.map((key) => {
    const left = counts.get(key) ?? 0;
    counts.set(key, Math.max(left - 1, 0));
    return left === 0;
  });
}

// A longest-common-subsequence diff in order: an entry on one side that the other side has in
// the same order is not marked, so one added line marks only that line.
/**
 * @param {string[]} legacy
 * @param {string[]} replay
 * @returns {Marks}
 */
function diffSequence(legacy, replay) {
  const n = legacy.length;
  const m = replay.length;
  const table = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      table[i][j] =
        legacy[i] === replay[j]
          ? table[i + 1][j + 1] + 1
          : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const marks = { legacy: new Array(n).fill(true), replay: new Array(m).fill(true) };
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (legacy[i] === replay[j]) {
      marks.legacy[i] = false;
      marks.replay[j] = false;
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }
  return marks;
}

// A key of a value with its object keys sorted, so the key order of a body does not matter.
/**
 * @param {unknown} value
 * @returns {string}
 */
function canonical(value) {
  if (Array.isArray(value)) {
    return `[${value.map(canonical).join(',')}]`;
  }
  if (value !== null && typeof value === 'object') {
    const fields = /** @type {Record<string, unknown>} */ (value);
    const pairs = Object.keys(fields)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonical(fields[key])}`);
    return `{${pairs.join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

// Judges the rows of one area against its records. The records are keyed `<row-id>.<width>`.
/**
 * @typedef {'holds' | 'differs' | 'named difference' | 'missing' | 'unsteady' | 'absent' | 'not provable' | 'unrecorded'} Outcome
 * @typedef {{width: number, legacy: RecordData | undefined, replay: RecordData | undefined, diff: Comparison | undefined}} WidthJudgement
 * @typedef {import('./coverage.mjs').Row & {outcome: Outcome, problems: string[], widths: WidthJudgement[]}} JudgedRow
 * @typedef {import('./coverage.mjs').Break & {noticed: boolean}} JudgedBreak
 * @typedef {{rows: JudgedRow[], breaks: JudgedBreak[], errors: string[], failed: boolean}} AreaJudgement
 */

/**
 * @param {import('./coverage.mjs').ParsedList} list
 * @param {Map<string, RecordData>} legacy
 * @param {Map<string, RecordData>} replay
 * @returns {AreaJudgement}
 */
export function judgeArea(list, legacy, replay) {
  const rows = list.rows.map((row) => judgeRow(row, legacy, replay));
  // A break is noticed when a row it names has a legacy record. Decided here only.
  const breaks = list.breaks.map((item) => ({
    ...item,
    noticed: item.noticedBy.some((id) => hasLegacy(id, legacy)),
  }));
  const errors = [
    ...list.errors,
    ...recordErrors(list.rows, legacy, replay),
    ...breakErrors(breaks),
  ];
  const failed = errors.length > 0 || rows.some((row) => row.problems.length > 0);
  return { rows, breaks, errors, failed };
}

/**
 * @param {import('./coverage.mjs').Row} row
 * @param {Map<string, RecordData>} legacy
 * @param {Map<string, RecordData>} replay
 * @returns {JudgedRow}
 */
function judgeRow(row, legacy, replay) {
  const widths = WIDTHS.map((width) => {
    const key = `${row.id}.${width}`;
    const left = legacy.get(key);
    const right = replay.get(key);
    const diff = left && right ? compareRecords(left, right) : undefined;
    return { width, legacy: left, replay: right, diff };
  });
  const problems = widths.flatMap((judgement) => problemsAt(row, judgement));
  if (row.status === 'unsteady') {
    problems.unshift('unsteady: it held on only one of the two runs');
  }
  return { ...row, outcome: outcomeOf(row, widths), problems, widths };
}

/**
 * @param {import('./coverage.mjs').Row} row
 * @param {WidthJudgement} judgement
 * @returns {string[]}
 */
function problemsAt(row, judgement) {
  const { width, legacy, replay, diff } = judgement;
  const problems = [];
  if (legacy !== undefined && replay === undefined) {
    problems.push(`not replayed at ${width}`);
  } else if (isMissing(row, judgement)) {
    problems.push(`no legacy record at ${width}`);
  }
  if (diff?.differs && row.status !== 'named difference') {
    problems.push(`differs at ${width}`);
  }
  return problems;
}

/**
 * The result of a row. A missing record comes before a difference, and an absent or not provable row
 * keeps its status whatever its records, so it is never counted as holding.
 * @param {import('./coverage.mjs').Row} row
 * @param {WidthJudgement[]} widths
 * @returns {Outcome}
 */
function outcomeOf(row, widths) {
  if (row.status === 'unsteady') {
    return 'unsteady';
  }
  if (widths.some((judgement) => isMissing(row, judgement))) {
    return 'missing';
  }
  if (widths.some((judgement) => judgement.diff?.differs)) {
    return row.status === 'named difference' ? 'named difference' : 'differs';
  }
  if (row.status === 'named difference') {
    return 'named difference';
  }
  if (row.status === 'absent' || row.status === 'not provable') {
    return /** @type {Outcome} */ (row.status);
  }
  const recorded = widths.some(
    (judgement) => judgement.legacy !== undefined || judgement.replay !== undefined,
  );
  return recorded ? 'holds' : 'unrecorded';
}

// A legacy record with no replay is not replayed. Without a legacy record, a replay record is
// missing one, and a covered or named difference row needs one.
/**
 * @param {import('./coverage.mjs').Row} row
 * @param {WidthJudgement} judgement
 * @returns {boolean}
 */
function isMissing(row, judgement) {
  if (judgement.legacy === undefined) {
    return judgement.replay !== undefined || NEEDS_LEGACY.includes(row.status);
  }
  return judgement.replay === undefined;
}

// Every record names a row and a width the report compares.
/**
 * @param {import('./coverage.mjs').Row[]} rows
 * @param {Map<string, RecordData>} legacy
 * @param {Map<string, RecordData>} replay
 * @returns {string[]}
 */
function recordErrors(rows, legacy, replay) {
  const ids = new Set(rows.map((row) => row.id));
  return [...new Set([...legacy.keys(), ...replay.keys()])].flatMap((key) => {
    const match = KEY.exec(key);
    if (match === null) {
      return [`record ${key} is not named <row-id>.<width>`];
    }
    if (!ids.has(match[1] ?? '')) {
      return [`record ${key} names no row`];
    }
    return WIDTHS.includes(Number(match[2]))
      ? []
      : [`record ${key} has a width the report does not compare`];
  });
}

// A break with no reason needs a record that notices it.
/**
 * @param {JudgedBreak[]} breaks
 * @returns {string[]}
 */
function breakErrors(breaks) {
  return breaks
    .filter((item) => item.reason === '' && !item.noticed)
    .map((item) => `break ${item.name} is not noticed by a record and has no reason`);
}

/**
 * @param {string} id
 * @param {Map<string, RecordData>} legacy
 * @returns {boolean}
 */
function hasLegacy(id, legacy) {
  return WIDTHS.some((width) => legacy.has(`${id}.${width}`));
}
