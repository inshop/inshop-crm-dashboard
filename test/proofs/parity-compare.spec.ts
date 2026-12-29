import { describe, expect, it } from 'vitest';
import {
  compareRecords,
  judgeArea,
  normalise,
  type RecordData,
} from '../../parity/report/compare.mjs';
import { parseList } from '../../parity/report/coverage.mjs';
import { pixelShare } from '../../parity/report/pixels.mjs';
import { base, CLIENTS, pair, png, record, records } from '../support/parity-fixtures';

// The comparison, the coverage parser and the pixel share are tested on small records, with no
// legacy and no new system running.

describe('the pixel share', () => {
  it('is 0 for equal images', () => {
    const image = png(10, 10, () => 7);
    expect(pixelShare(image, image)).toBe(0);
  });

  it('is the exact share of a changed block', () => {
    const before = png(10, 10, () => 7);
    const after = png(10, 10, (x, y) => (x < 2 && y < 5 ? 9 : 7));
    expect(pixelShare(before, after)).toBe(0.1);
  });

  it('counts the pixels outside the overlap of two sizes as differing', () => {
    const narrow = png(10, 10, () => 7);
    const wide = png(12, 10, () => 7);
    expect(pixelShare(narrow, wide)).toBeCloseTo(20 / 120);
  });
});

const LIST = `# Clients

| id | behavior | old route | status | note |
| --- | --- | --- | --- | --- |
| clients-list | the list shows the clients | /clients | covered | |
| clients-delete | a delete asks first | /clients/delete | named difference | R7 security: the new code refuses a delete of another tenant |
| clients-export | the export is a link | /clients/export | absent | the legacy has no export page |

| break | kind | noticed by | reason |
| --- | --- | --- | --- |
| clients-sort | value | clients-list | |
| clients-limit | condition | | the limit is only in the database |
`;

function errorsOf(markdown: string): string[] {
  return parseList('clients', markdown).errors;
}

describe('the coverage list parser', () => {
  it('reads the rows and the breaks of a good list', () => {
    const list = parseList('clients', LIST);
    expect(list.errors).toEqual([]);
    expect(list.rows[0]).toEqual({
      id: 'clients-list',
      behavior: 'the list shows the clients',
      route: '/clients',
      status: 'covered',
      note: '',
    });
    expect(list.breaks).toEqual([
      { name: 'clients-sort', kind: 'value', noticedBy: ['clients-list'], reason: '' },
      {
        name: 'clients-limit',
        kind: 'condition',
        noticedBy: [],
        reason: 'the limit is only in the database',
      },
    ]);
  });

  it('reads a list with no break table', () => {
    const list = parseList('clients', LIST.split('\n\n| break').at(0) ?? '');
    expect(list.errors).toEqual([]);
    expect(list.breaks).toEqual([]);
  });

  it('unescapes a pipe that a cell holds', () => {
    const list = parseList(
      'clients',
      '| id | behavior | old route | status | note |\n| --- | --- | --- | --- | --- |\n| clients-a | a \\| b | /a | covered | |',
    );
    expect(list.rows.at(0)?.behavior).toBe('a | b');
  });

  it('names a list with no row table', () => {
    expect(errorsOf('# Clients')).toEqual(['no row table']);
  });

  it('names a duplicate id', () => {
    const markdown = LIST.replace('clients-delete', 'clients-list');
    expect(errorsOf(markdown)).toEqual(['duplicate id clients-list']);
  });

  it('names an id that does not start with the area', () => {
    const markdown = LIST.replace('clients-export', 'users-export');
    expect(errorsOf(markdown)).toEqual(['id users-export is not a slug that starts with clients-']);
  });

  it('names a status that is not one of the statuses', () => {
    const markdown = LIST.replace('| covered |', '| done |');
    expect(errorsOf(markdown)).toEqual([
      'row clients-list has status "done", which is not a status',
    ]);
  });

  it('names an absent row with an empty note', () => {
    const markdown = LIST.replace('the legacy has no export page', '');
    expect(errorsOf(markdown)).toEqual(['row clients-export is absent and has no note']);
  });

  it('names a break kind that is not a kind', () => {
    const markdown = LIST.replace('| value |', '| hint |');
    expect(errorsOf(markdown)).toEqual(['break clients-sort has kind "hint", which is not a kind']);
  });
});

describe('the normaliser', () => {
  it('replaces a password and a token at any depth, and counts them', () => {
    const body = { username: 'demo', password: 'hunter2', nested: { refresh_token: 'abc' } };
    const replaced = normalise(
      record('clients-login', 1440, {
        requests: [{ method: 'POST', path: '/api/login', body, status: 200 }],
      }),
    );
    expect(replaced.requests.at(0)?.body).toEqual({
      username: 'demo',
      password: '<password:1>',
      nested: { refresh_token: '<token:1>' },
    });
    expect(replaced.replaced).toEqual({ password: 1, token: 1 });
  });

  it('keeps the kind of a JSON body and of a form-encoded body', () => {
    const replaced = normalise(
      record('clients-login', 1440, {
        requests: [
          { method: 'POST', path: '/a', body: '{"password":"x1"}', status: 200 },
          { method: 'POST', path: '/b', body: 'user=demo&password=x2', status: 200 },
        ],
      }),
    );
    expect(replaced.requests.at(0)?.body).toBe('{"password":"<password:1>"}');
    expect(replaced.requests.at(1)?.body).toBe('user=demo&password=%3Cpassword%3A2%3E');
  });

  it('gives equal values the same number', () => {
    const replaced = normalise(
      record('clients-login', 1440, {
        requests: [
          { method: 'POST', path: '/a', body: { password: 'same' }, status: 200 },
          { method: 'POST', path: '/b', body: { password: 'same' }, status: 200 },
          { method: 'POST', path: '/c', body: { password: 'other' }, status: 200 },
        ],
      }),
    );
    expect(replaced.requests.map((item) => item.body)).toEqual([
      { password: '<password:1>' },
      { password: '<password:1>' },
      { password: '<password:2>' },
    ]);
    expect(replaced.replaced.password).toBe(3);
  });

  it('does not replace an empty value', () => {
    const replaced = normalise(
      record('clients-login', 1440, {
        requests: [{ method: 'POST', path: '/a', body: { password: '' }, status: 200 }],
      }),
    );
    expect(replaced.requests.at(0)?.body).toEqual({ password: '' });
    expect(replaced.replaced).toEqual({ password: 0, token: 0 });
  });

  it('replaces a string inside an object under a password field, and counts it', () => {
    const replaced = normalise(
      record('clients-login', 1440, {
        requests: [
          {
            method: 'POST',
            path: '/api/login',
            body: { plainPassword: { first: 'hunter2', second: 'hunter2' } },
            status: 200,
          },
        ],
      }),
    );
    expect(replaced.requests.at(0)?.body).toEqual({
      plainPassword: { first: '<password:1>', second: '<password:1>' },
    });
    expect(replaced.replaced.password).toBe(2);
  });

  it('numbers the same calls the same when random token values sort in opposite order', () => {
    const call = (token: string, user: string) => ({
      method: 'POST',
      path: '/api/x',
      body: { token, user },
      status: 200,
    });
    const legacy = record('clients-x', 1440, {
      requests: [call('a-token', 'a'), call('b-token', 'b')],
    });
    const replay = record('clients-x', 1440, {
      requests: [call('z-token', 'a'), call('y-token', 'b')],
    });
    expect(compareRecords(normalise(legacy), normalise(replay)).differs).toBe(false);
  });
});

describe('the comparison of two records', () => {
  it('finds no difference in equal records', () => {
    const result = compareRecords(record('x', 1440), record('x', 1440));
    expect(result.differs).toBe(false);
  });

  it('marks a changed text and only that line', () => {
    const result = compareRecords(
      record('x', 1440, { texts: ['Clients', 'Total 3'] }),
      record('x', 1440, { texts: ['Clients', 'Total 4'] }),
    );
    expect(result.differs).toBe(true);
    expect(result.texts).toEqual({ legacy: [false, true], replay: [false, true] });
  });

  it('marks only the added line', () => {
    const result = compareRecords(
      record('x', 1440, { texts: ['A', 'C'] }),
      record('x', 1440, { texts: ['A', 'B', 'C'] }),
    );
    expect(result.texts).toEqual({ legacy: [false, false], replay: [false, true, false] });
  });

  it('marks a changed request on both sides', () => {
    const replay = record('x', 1440, {
      requests: [
        { method: 'GET', path: '/api/clients', status: 500 },
        { method: 'GET', path: '/api/groups', status: 200 },
      ],
    });
    const result = compareRecords(record('x', 1440), replay);
    expect(result.requests).toEqual({ legacy: [true, false], replay: [true, false] });
  });

  it('does not differ on requests in another order', () => {
    const reversed = record('x', 1440, { requests: [...record('x', 1440).requests].reverse() });
    expect(compareRecords(record('x', 1440), reversed).differs).toBe(false);
  });

  it('marks a changed behaviour in order', () => {
    const result = compareRecords(
      record('x', 1440, {
        behaviour: [
          { step: 0, path: '/a' },
          { step: 1, path: '/b' },
        ],
      }),
      record('x', 1440, {
        behaviour: [
          { step: 0, path: '/a' },
          { step: 1, path: '/c' },
        ],
      }),
    );
    expect(result.behaviour).toEqual({ legacy: [false, true], replay: [false, true] });
  });

  it('marks a changed title and nothing else', () => {
    const result = compareRecords(
      record('x', 1440, { title: 'Homepage title - v2' }),
      record('x', 1440, { title: 'Homepage title - v3' }),
    );
    expect(result.differs).toBe(true);
    expect(result.title).toEqual({ legacy: [true], replay: [true] });
    expect(result.texts).toEqual({ legacy: [false], replay: [false] });
  });

  it('differs when the replaced counts differ', () => {
    const result = compareRecords(
      record('x', 1440, { replaced: { password: 1, token: 0 } }),
      record('x', 1440),
    );
    expect(result.replaced).toBe(true);
    expect(result.differs).toBe(true);
  });
});

function judge(markdown: string, legacy: RecordData[], replay: RecordData[]) {
  return judgeArea(parseList('clients', markdown), records(legacy), records(replay));
}

function outcomes(judged: ReturnType<typeof judge>): Record<string, string> {
  return Object.fromEntries(judged.rows.map((row) => [row.id, row.outcome]));
}

function failingRows(judged: ReturnType<typeof judge>): string[] {
  return judged.rows.filter((row) => row.problems.length > 0).map((row) => row.id);
}

describe('judging an area', () => {
  it('passes unchanged records, and gives each row its outcome', () => {
    const { legacy, replay } = base();
    const judged = judge(CLIENTS, legacy, replay);
    expect(judged.failed).toBe(false);
    expect(judged.errors).toEqual([]);
    expect(outcomes(judged)).toEqual({
      'clients-list': 'holds',
      'clients-edit': 'holds',
      'clients-delete': 'named difference',
      'clients-export': 'unrecorded',
      'clients-import': 'absent',
      'clients-admin': 'not provable',
    });
  });

  it('fails only the row with a changed text', () => {
    const { legacy, replay } = base();
    replay.splice(2, 1, record('clients-edit', 1440, { texts: ['Saved'] }));
    const judged = judge(CLIENTS, legacy, replay);
    expect(judged.failed).toBe(true);
    expect(failingRows(judged)).toEqual(['clients-edit']);
    expect(outcomes(judged)['clients-edit']).toBe('differs');
  });

  it.each([
    ['request', { requests: [{ method: 'GET', path: '/api/clients', status: 500 }] }],
    ['behaviour', { behaviour: [{ step: 0, path: '/elsewhere' }] }],
    ['title', { title: 'Homepage title - v3' }],
  ])('fails only the row with a changed %s', (_, patch) => {
    const { legacy, replay } = base();
    replay.splice(2, 1, record('clients-edit', 1440, patch));
    expect(failingRows(judge(CLIENTS, legacy, replay))).toEqual(['clients-edit']);
  });

  it('fails only the row whose legacy record is removed', () => {
    const { legacy, replay } = base();
    legacy.splice(2, 1);
    const judged = judge(CLIENTS, legacy, replay);
    expect(failingRows(judged)).toEqual(['clients-edit']);
    expect(outcomes(judged)['clients-edit']).toBe('missing');
  });

  it('fails only the row whose replay record is removed', () => {
    const { legacy, replay } = base();
    replay.splice(2, 1);
    const judged = judge(CLIENTS, legacy, replay);
    expect(failingRows(judged)).toEqual(['clients-edit']);
    expect(judged.rows.at(1)?.problems).toEqual(['not replayed at 1440']);
  });

  it('fails a pending row whose record changed', () => {
    const { legacy, replay } = base();
    legacy.push(...pair('clients-export', { texts: ['Export'] }));
    replay.push(...pair('clients-export', { texts: ['Exported'] }));
    const judged = judge(CLIENTS, legacy, replay);
    expect(failingRows(judged)).toEqual(['clients-export']);
    expect(outcomes(judged)['clients-export']).toBe('differs');
  });

  it('fails a pending row whose legacy record is missing', () => {
    const { legacy, replay } = base();
    replay.push(...pair('clients-export'));
    const judged = judge(CLIENTS, legacy, replay);
    expect(failingRows(judged)).toEqual(['clients-export']);
  });

  it('fails an unsteady row', () => {
    const { legacy, replay } = base();
    const markdown = CLIENTS.replace('| covered |', '| unsteady |');
    const judged = judge(markdown, legacy, replay);
    expect(failingRows(judged)).toContain('clients-list');
    expect(outcomes(judged)['clients-list']).toBe('unsteady');
  });

  it('names a record that names no row', () => {
    const { legacy, replay } = base();
    legacy.push(record('clients-ghost', 1440));
    const judged = judge(CLIENTS, legacy, replay);
    expect(judged.errors).toEqual(['record clients-ghost.1440 names no row']);
    expect(judged.failed).toBe(true);
  });

  it('fails a break that no record notices and that has no reason', () => {
    const { legacy, replay } = base();
    const markdown = `${CLIENTS}| clients-orphan | effect | clients-delete-missing | |\n`;
    const judged = judge(markdown, legacy, replay);
    expect(judged.errors).toEqual([
      'break clients-orphan is not noticed by a record and has no reason',
    ]);
  });

  it('passes a break noticed by a record and a break with a reason', () => {
    const { legacy, replay } = base();
    const markdown = `${CLIENTS}| clients-limit | condition | | the limit is only in the database |\n`;
    expect(judge(markdown, legacy, replay).errors).toEqual([]);
  });

  it('keeps an absent or not provable row apart even when its records match', () => {
    const { legacy, replay } = base();
    legacy.push(...pair('clients-import'), ...pair('clients-admin'));
    replay.push(...pair('clients-import'), ...pair('clients-admin'));
    const judged = judge(CLIENTS, legacy, replay);
    expect(outcomes(judged)['clients-import']).toBe('absent');
    expect(outcomes(judged)['clients-admin']).toBe('not provable');
    expect(failingRows(judged)).toEqual([]);
  });

  it('gives a named difference that differs and lacks a record at 390 the outcome missing', () => {
    const { legacy, replay } = base();
    legacy.splice(5, 1);
    const judged = judge(CLIENTS, legacy, replay);
    expect(outcomes(judged)['clients-delete']).toBe('missing');
    expect(failingRows(judged)).toEqual(['clients-delete']);
  });

  it('reports each break with whether a record notices it', () => {
    const { legacy, replay } = base();
    const judged = judge(CLIENTS, legacy, replay);
    expect(judged.breaks).toEqual([
      {
        name: 'clients-sort',
        kind: 'value',
        noticedBy: ['clients-list'],
        reason: '',
        noticed: true,
      },
    ]);
  });
});
