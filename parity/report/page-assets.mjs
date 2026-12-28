// The style and the script of the parity report page. Both are inlined in the page, so it opens
// with no network. The script only hides and shows the rows of the list.

export const STYLE = `
:root { color-scheme: light dark; --bg: #ffffff; --fg: #1d1f23; --muted: #5b616e; --line: #d7dae0; --diff: #fbd9d5; --ok: #dff3e4; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #16181d; --fg: #e8eaee; --muted: #9aa1ad; --line: #353a44; --diff: #5a2a25; --ok: #1f3a27; }
}
body { background: var(--bg); color: var(--fg); font: 14px/1.5 system-ui, sans-serif; margin: 2rem auto; max-width: 1200px; padding: 0 1rem; }
h1 { font-size: 1.4rem; } h2 { font-size: 1.1rem; margin-top: 2rem; border-bottom: 1px solid var(--line); }
h4, h5, h6 { margin: 0.6rem 0 0.2rem; }
.verdict { font-size: 1.1rem; font-weight: 600; }
.muted { color: var(--muted); }
table { border-collapse: collapse; width: 100%; margin: 0.5rem 0 1rem; }
th, td { border: 1px solid var(--line); padding: 0.3rem 0.5rem; text-align: left; vertical-align: top; }
ol, ul { padding-left: 1.4rem; margin: 0.2rem 0; }
code, pre { white-space: pre-wrap; word-break: break-word; font-size: 13px; }
.diff { background: var(--diff); }
.flag { font-weight: 600; margin-right: 0.4rem; }
.problem { color: #b3261e; font-weight: 600; }
.controls { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; margin: 0.5rem 0; }
details { border: 1px solid var(--line); border-radius: 6px; padding: 0.4rem 0.7rem; margin: 0.4rem 0; }
summary { cursor: pointer; }
.sides, .shots { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.shots img { max-width: 100%; border: 1px solid var(--line); }
@media print {
  body { background: #ffffff; color: #000000; max-width: none; }
  .controls { display: none; }
  details { border-color: #999999; break-inside: avoid; }
  details::details-content { content-visibility: visible; display: block; }
  .diff { background: #f3c4bf; }
}
`;

export const SCRIPT = `
(function () {
  var search = document.getElementById('filter-search');
  var area = document.getElementById('filter-area');
  var status = document.getElementById('filter-status');
  var problems = document.getElementById('filter-problem');
  var rows = Array.prototype.slice.call(document.querySelectorAll('details[data-area]'));
  function shown(row, text) {
    return (text === '' || row.textContent.toLowerCase().indexOf(text) !== -1) &&
      (area.value === '' || row.dataset.area === area.value) &&
      (status.value === '' || row.dataset.status === status.value) &&
      (!problems.checked || row.dataset.problem === 'true');
  }
  function apply() {
    var text = search.value.trim().toLowerCase();
    rows.forEach(function (row) { row.hidden = !shown(row, text); });
  }
  [search, area, status, problems].forEach(function (control) {
    control.addEventListener('input', apply);
    control.addEventListener('change', apply);
  });
})();
`;
