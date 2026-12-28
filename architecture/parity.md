# Parity suite

The parity suite checks that the new dashboard does what the old admin does. It has three parts.

- Recording and replay: `npm run parity -- <area>` replays an area's scenarios on its target and judges them, and `npm run parity -- <area> --record` records them from the old admin (legacy only). The run's files are `parity/recording/run.mjs` (`runParity`, and the command line), `scenarios.mjs` (`loadArea`: the target marker and the scenarios) and `store.mjs` (`emptyFolder`, `writeRecord`). `scripts/checks/browser.mjs` `openRecorder` opens each scenario in a new context at its width, 1440x900 or 390x844, with the clock at `clockNow()`.
- Target: the area's marker file `parity/screens/<area>/target` names `legacy` or `new` (`legacy` when absent), and `PARITY_TARGET` overrides it. The new target needs `PARITY_URL`, and `PARITY_COMMIT` names its commit (`unknown` when absent).
- Scenarios: the default export of `parity/screens/<area>/scenarios.mjs` (none when absent), each `{id, user, path, steps}`. `id` is a row id, `user` is `{login, password}` or left out for signed out, `path` is the page, and each step is `{action: click|fill|press, selector, value}`. A recording signs in through the old admin's own form at `/`, and never through the sign-in front (`parity/legacy/front.mjs`). The recording starts at the scenario's path, after the sign-in. Each scenario and width starts from a restore of the old data. After the sign-in, the open and each step, the recorder waits until the page has no request in flight and none has started in a quiet window of 500 ms, so a step's requests and its navigation are in its record; a page that never settles fails the scenario after 30 windows. An area name is a lowercase slug, and any other name is refused before the run touches a file.
- Records: a record is `parity/screens/<area>/records/<row-id>.<width>.json` with its screenshot beside it, written only by `--record` and through `normalise`. A replay writes its report folder, `coverage/parity/<area>/`: the report at `index.html` and the replay's records under `records/`. That folder is emptied first, so no stale record passes. It is the only report folder: no run variable names another. Each area's check sets `"artifacts": "coverage/parity/<area>"` on its `.swarmloop.json` entry, or the run does not keep the report (the area checks task adds those entries).
- Report: a replay is judged by `writeReport` against the area's list (`docs/parity/screens/<area>.md`) and the records of the legacy folder. The run's problems name a failing scenario and width, a failed report, or a failed area name, list or write; a failed report names the report page, which marks the failing rows.
- Record format: `id`, `width`, `texts`, `requests` (method, path, body, status), `behaviour` (step and path) and `replaced` (the counts of the normaliser). No header, cookie or token is stored.
- Coverage list: `docs/PARITY.md` indexes one `docs/parity/screens/<area>.md` per area. Each area file holds a row table `| id | behavior | old route | status | note |` and an optional break table `| break | kind | noticed by | reason |`, with `\|` for a literal pipe.

The report lives in `parity/report/`, one job per file.

- `coverage.mjs`: `parseList` reads an area file into rows, breaks and errors.
- `compare.mjs`: `normalise` is the one normaliser (password and token body fields, at any depth, counted); `compareRecords` marks the differing texts, requests and behaviour of two records; `judgeArea` gives each row its outcome and problems, and the area's errors.
- `pixels.mjs`: `pixelShare` is the share of differing pixels of two PNGs. It is shown and never fails.
- `page.mjs` and `page-assets.mjs`: `renderPage` writes one static `index.html` with no network, and escapes all recorded text.
- `write.mjs`: `writeReport({areas, targets, outDir})` reads the area files and folders, writes the page and its screenshots, and returns the exit code. It reads no environment and no clock: the caller gives each target's commit and time.

The exit code is 1 when a row has a problem or an area has an error.

- A row has a problem when it is unsteady, when it differs and its status is not named difference, when a legacy record has no replay, or when a replay record has no legacy record. A covered or named difference row with no legacy record at 1440 or 390 has a problem too.
- An area has an error when its list is malformed, when a record names no row or a width the report does not compare, or when a break has neither a record that notices it nor a reason.

Absent, not provable and unrecorded rows with no records do not fail, and the pixel share never fails. An absent or not provable row is never counted as holding.
