# Rules for changes to inshop-crm-dashboard

These rules hold for every change. A check or a reviewer reads each one. The numbers
are the ones of the lint config (`eslint.config.mjs`) and the structure check
(`scripts/checks/structure.mjs`); change them in both places or not at all.

## Size and shape

- A product file has at most 400 counted lines; blank and comment lines do not count.
  Split a file before it passes about 340 lines, by responsibility, in a move-only change.
  Never squeeze code under a limit.
- A function has complexity 20 at most.
- A folder holds at most 12 product files. A subfolder holds at least 3. The map's folders
  and section areas, and the route folders under `src/app/`, are exempt from that minimum.
- A file name does not repeat its folder. No folder is named `utils`, `helpers`,
  `misc` or `common`.
- A new responsibility goes in its own file, named for it, in the folder of that
  responsibility. Search the tree for a helper before writing one. Remove what a
  change leaves unused, in the same change.

## Tests

- A test fails when the change is reverted. It checks behavior through the public
  interface, with no private calls, no mock call counts, no large snapshots, and fake
  time instead of sleeping. Product code never imports a test library.
- Tests run in random order, so no test depends on another. Each starts the state it needs.
- Never loosen, skip or delete a test, and never raise a timeout or a retry count, to make a check pass.
- Every check and every rule has a proof under `test/proofs/`, which gives it a bad
  input and passes only when the check refuses it. A proof that needs a temporary tree
  makes it with `test/support/tree.ts`.

## Changes

- Make the smallest change that does the task. Fix the cause, not the symptom.
- One general rule, with no special case for one input or one name.
- A capability goes away only when the task says so.
- Free packages only, and no package from MUI X Pro or Premium. No new dependency unless
  the task needs it. Change a dependency through npm, never by editing the lockfile.
- A change to a mechanism's rule or design updates its architecture file in the same change.

## Architecture

- Every mechanism has one path. A second way to do a job the map does once, a second
  copy of shared state, or a second read of data the flow already holds is refused.
- The settings are read only in `src/app/api/[...path]/route.ts`, and the API is called
  only from that route and from the generated client in `src/api/`. The route holds the
  session token in an httpOnly cookie, and no browser script sees it.
- Logs are not written with `console` in `src/`.
- Time, configuration and logs each go through one place: settings are read only in the
  route file, logs are not written with `console`, and time is read through one clock
  place, which the map does not name yet. Until it does, no code reads the clock.
- No value that belongs in the settings is written in the code.
- An external service sits behind an interface of its kind: the API sits behind the route
  and the generated client, and no other code calls it.
- A secret is never logged, put in a URL or sent to a client, and the sign-in token never
  reaches the browser.
- The rights are decided only in `src/components/rights.ts`, and all screen texts are in
  `src/lang/index.ts`. A section names its columns and fields and does not redo either.
- A section imports no other section. The shared components import no section and no page.
- `dangerouslySetInnerHTML` is never used.
- Code, comments and commit messages are in English.

## Owners in the map

Each rule of `ARCHITECTURE.md` Part 1 has its owner. A change that moves a rule to another
place updates the map in the same change, and a change that adds code outside its owner is
returned.

## Errors and traces

- Errors are answered and logged in one way, and no answer carries a stack, a token or a
  secret. This is checked by a reviewer reading the diff: there is no code yet that answers
  errors or writes logs.

## Examples

No sample section exists yet. The first section built is the example of the shape of a
section: its folder under `src/sections/<area>/`, its columns and fields, and its page.

## Checks to run before a change is handed over

The commands are in `package.json` and listed in `.swarmloop.json`. `node scripts/checks/all.mjs`
runs every listed check whose `services` is `[]`, in order, as CI does. It leaves out the others,
which need services: a check without the key needs all of them, as `legacy-smoke` does. The old
system's services are not started by a plain up. Run the legacy check with
`docker compose --profile legacy up --wait legacy-admin legacy-mail`, then `npm run legacy-smoke` and
`npm run legacy-recording`.
Each check holds the cores its entry in `.swarmloop.json` names (`cores`, and `browserCores` for a
browser check that sets it). The legacy check takes about 100 to 130 s as the time of the check itself
in a run, including the start of the old system's services and not the wait for a place; the check
reports no time per step.
The browser they open is the run's renderer when `SWARMLOOP_CDP_URL` is set, and otherwise a
Chromium of its own (`npx playwright install chromium`). The run image names its own Chromium in `PARITY_BROWSER`, and a run with no renderer launches that one. The CI `legacy` and `legacy-again` jobs run side by side, each from clean: each starts the old
system while it installs its dependencies and the smoke check's browser, then runs
`npm run legacy-smoke` once; `legacy` also runs `npm run legacy-recording`. Each takes about 4 min,
estimated from the CI log of 2026-12-28 and not measured after this change, against a target of about
3.5 min that is not shown to be met; the CI time of `legacy-recording` is not measured, and it may make
`legacy` longer. A layer cache for the old system's images is the next option if CI runs stay above
the target. Every check of `.swarmloop.json` runs in some CI job: `test/proofs/ci.spec.ts` fails when one
does not. It does not run `npm run audit`: CI runs the audit as its own blocking step of the `checks`
job, because the audit needs a network and a run's checks step has none.
