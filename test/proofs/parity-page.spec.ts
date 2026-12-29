import { describe, expect, it } from 'vitest';
import { type RecordData, judgeArea } from '../../parity/report/compare.mjs';
import { parseList } from '../../parity/report/coverage.mjs';
import { renderPage } from '../../parity/report/page.mjs';
import { base, CLIENTS, pair, record, records, TARGETS } from '../support/parity-fixtures';

// The report page is tested on small judged areas, with no legacy and no new system running.

function reportOf(markdown: string, legacy: RecordData[], replay: RecordData[]) {
  const judged = judgeArea(parseList('clients', markdown), records(legacy), records(replay));
  return { targets: TARGETS, areas: [{ area: 'clients', ...judged }] };
}

describe('the report page', () => {
  it('escapes recorded markup in a note, a text, a path and a body', () => {
    const note = '<script>alert(1)</script>';
    const markdown = CLIENTS.replace('R7 security: refused', note);
    const same = pair('clients-delete', {
      texts: ['<b>Total</b>'],
      requests: [{ method: 'GET', path: '/api/x?<img src=x>', body: { note: '<i>' }, status: 200 }],
    });
    const html = renderPage(reportOf(markdown, same, same));
    expect(html).not.toContain(note);
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).not.toContain('<b>Total</b>');
    expect(html).toContain('&lt;b&gt;Total&lt;/b&gt;');
    expect(html).not.toContain('<img src=x>');
    expect(html).toContain('&lt;img src=x&gt;');
    expect(html).toContain('&lt;i&gt;');
  });

  it('shows the verdict in numbers', () => {
    const { legacy, replay } = base();
    replay.splice(2, 1, record('clients-edit', 1440, { texts: ['Saved'] }));
    const html = renderPage(reportOf(CLIENTS, legacy, replay));
    expect(html).toContain('1 broken, 1 holding, 1 named differences, 3 not proven.');
    expect(html).toContain('1 breaks listed, 1 noticed, 0 not noticed.');
  });

  it('holds no http or https src or href', () => {
    const { legacy, replay } = base();
    const html = renderPage(reportOf(CLIENTS, legacy, replay));
    expect(html).not.toMatch(/(src|href)="https?:/);
  });

  it('marks only the differing entry and shows the share', () => {
    const { legacy, replay } = base();
    replay.splice(0, 1, record('clients-list', 1440, { texts: ['Other'] }));
    const report = reportOf(CLIENTS, legacy, replay);
    const areas = report.areas.map((area) => ({
      ...area,
      rows: area.rows.map((row) => ({
        ...row,
        widths: row.widths.map((width) => ({ ...width, share: 0.1 })),
      })),
    }));
    const html = renderPage({ ...report, areas });
    // The changed text is marked on each side, the legacy line and the replay line, in its own row only.
    const section = (id: string, next: string) =>
      html.slice(html.indexOf(`<details id="${id}"`), html.indexOf(`<details id="${next}"`));
    expect(section('clients-list', 'clients-edit').match(/class="diff"/g)).toHaveLength(2);
    expect(section('clients-edit', 'clients-delete').match(/class="diff"/g)).toBeNull();
    expect(html).toContain('10.00% of pixels differ');
  });

  it('lists an absent row with matching records apart, and does not count it as holding', () => {
    const { legacy, replay } = base();
    legacy.push(...pair('clients-import'));
    replay.push(...pair('clients-import'));
    const html = renderPage(reportOf(CLIENTS, legacy, replay));
    expect(html).toContain('0 broken, 2 holding, 1 named differences, 3 not proven.');
    expect(html).toContain('<td>clients-import</td>');
  });

  it('counts rows by their list status, and marks each row with it', () => {
    const { legacy, replay } = base();
    const html = renderPage(reportOf(CLIENTS, legacy, replay));
    expect(html).toContain('<td>covered</td><td>2</td>');
    expect(html).toContain('<td>pending</td><td>1</td>');
    expect(html).toContain('data-status="pending"');
  });

  it('keeps an absent row that differs in the apart table, with its reason', () => {
    const { legacy, replay } = base();
    legacy.push(...pair('clients-import'));
    replay.push(...pair('clients-import', { texts: ['Other'] }));
    const html = renderPage(reportOf(CLIENTS, legacy, replay));
    expect(html).toContain('<td>clients-import</td><td>the import</td><td>absent</td>');
  });

  it('says there is no record on a side that has none', () => {
    const { legacy, replay } = base();
    const html = renderPage(reportOf(CLIENTS, legacy, replay));
    expect(html).toContain('No record.');
  });
});
