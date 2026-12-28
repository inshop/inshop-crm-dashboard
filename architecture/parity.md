# Parity suite

The parity suite checks that the new dashboard does what the old admin does. It has three parts.

- Recording and replay: the recorder (a later task) writes one record per row and width from the old admin, and replays the same scenarios on either target. Each record is `parity/screens/<area>/records/<row-id>.<width>.json` with its screenshot beside it, and the recorder calls `normalise` before it writes.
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
