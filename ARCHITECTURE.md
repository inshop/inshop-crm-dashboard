# inshop-crm-dashboard architecture

inshop-crm-dashboard is the rewrite of inshop-crm-admin (Nuxt 2, Vuetify 2) with Next.js (App Router), React, Material UI and TypeScript on current stable majors. It is the admin of inshop-crm and talks to the API of inshop-crm-server. Everything the old admin does, the new one does the same, and the parity records in `parity/` prove it.

This page has four parts. Part 1, the core, holds the concepts, the states, the flow and the numbered rules. Part 2 maps the code by folder, names the root files and describes the run environment. Part 3 indexes the processes, one file each under `architecture/`. Part 4 holds the dated decisions.

## Part 1: core

### Concepts

| Concept | Meaning |
|---|---|
| Section | One area of the admin (for example clients) that names its own columns and fields, in `src/sections/<area>/`. |
| Dictionary | A reference list (country, contact type, project type, project status, task status, label) that other records choose from. It has the same four pages as any section. |
| Record | One row of an entity served by the API. It is listed in the table, edited with the form fields or read on the show page. |
| Page frame | The shared layout that every page draws: header, menu and footer. |
| Show page | The read-only page of one record, at `/<e>/:id/show`. |
| Session | The signed-in state, held in the httpOnly session cookie. |
| Right | A permission that decides who may do an action. The rights are those of the old admin. |
| API description | The OpenAPI description of inshop-crm-server, kept in `openapi/`. |
| Generated client | The types and RTK Query hooks generated from the API description into `src/api/`. |
| Parity record | A recording of one screen, text, error or right of the old admin, kept in `parity/`. The new code is compared with it. |

### States

- **Signed out:** the visitor has no session cookie. What each page shows then is as the old admin records it in `parity/screens/sign-in/`.
- **Signed in:** the session cookie holds the token. The Next.js server adds the token to each API call, and no browser script sees it.

### Flow

browser page -> generated RTK Query hook -> `/api` on the Next.js server, which adds the token from the httpOnly cookie -> inshop-crm-server -> the answer is drawn by the table, the form fields or the show page

### Rules

1. Parity: everything the old admin does, the new one does the same: screens, texts, errors and who may do what. There are no new features and no new design. Owner: `src/sections/`, proven in `parity/`.
2. Layout: screens keep the same layout, elements and texts, compared by eye beside the old screenshot. Owner: `parity/`.
3. Links: the inshopcrm.com links in the footer and on the start page go to https://github.com/inshop/inshop-crm-dashboard. Owner: `src/components/PageFrame.tsx` and `src/app/`.
4. Pages: the pages use the App Router and keep the old page paths. Owner: `src/app/`.
5. Table: one table serves every section, and a section only names its columns. Owner: `src/components/DataTable.tsx`.
6. Form fields: one set of form fields serves every section, and a section only names its fields. Owner: `src/components/fields/`.
7. Page frame: one page frame serves every section. Owner: `src/components/PageFrame.tsx`.
8. Show page: one show page serves every `/<e>/:id/show`. Owner: `src/components/ShowPage.tsx`.
9. Generated client: types and RTK Query hooks are generated from `openapi/`, never written by hand, and none is `any`, `unknown` or empty. Owner: `src/api/`.
10. Session: the sign-in token is in an httpOnly cookie that the Next.js server adds to each API call, and no browser script sees it. The same place forwards `/api`. Owner: `src/app/api/[...path]/route.ts`.
11. Rights: who may do what is the same as in the old admin, and it is decided only in one place. Owner: `src/components/rights.ts`.
12. Texts: all screen texts are in one language file. Owner: `src/lang/index.ts`.
13. Packages: only free packages are used, and nothing from MUI X Pro or Premium. Owner: `package.json`.
14. Records: the records of the old screens and their parity report live in this repository. Owner: `parity/`, with its coverage list in `docs/PARITY.md`.
15. Run: `docker compose up` in a fresh clone starts the whole system with demo data and a demo login, at one public address: admin at `/`, API under `/api`. One setting, `PUBLIC_URL`, changes the address. Owner: `docker-compose.yml`.
16. License: MIT, with the old admin's copyright line. Owner: `LICENSE`.
17. README: its first line and its links are as Part 2 describes. Owner: `README.md`.
18. Image and setup: the image build and the setup command succeed from the head of the branch. Owner: `.swarmloop/Dockerfile` and `.swarmloop.json`.
19. Stack: Next.js, React, Material UI and TypeScript, each on its current stable major. Owner: `package.json`.

## Part 2: code by folder

- `src/app/`: the pages of the App Router, on the old page paths. `src/app/api/[...path]/route.ts` holds the session cookie and the `/api` forwarding to inshop-crm-server. Its files so far are `layout.tsx`, the root layout; `providers.tsx`, the client providers of the theme and the App Router cache; and `page.tsx`, the start page, which draws nothing yet.
- `src/sections/<area>/`: one folder per area, each naming its own columns and fields. The areas are `sign-in`, `dictionaries`, `clients`, `users`, `projects`, `dashboard` and `calendar`; `calendar` also holds history.
- `src/components/`: the shared pieces. `DataTable.tsx` is the table, `fields/` holds the form fields, `PageFrame.tsx` is the page frame, `ShowPage.tsx` is the show page, and `rights.ts` decides who may do what.
- `src/api/`: the generated client, with the types and the RTK Query hooks. It is generated from `openapi/` and not edited by hand.
- `src/lang/`: `index.ts`, the one language file.
- `openapi/`: the API description of inshop-crm-server, which the client is generated from.
- `parity/`: the parity suite and the records of the old screens and their parity report. The screen areas are in `parity/screens/<area>/`. The harness is `settings.mjs`, the one reader of the environment (the target, its address, the services call, the browser renderer, the demo login and the sign-in front's settings); `clock.mjs`, which reads the fixed time from `legacy/clock/now`; `services.mjs`, which runs a command in a legacy service; `snapshot.mjs`, which restores `snapshot.sql` and then `legacy/label.sql`; and `pages.mjs`, the 60 pages that the smoke check opens; the screens name all of them but the two user forms. `snapshot.sql` is the old API's demo database. `legacy/` holds the files of the old system: `Dockerfile.php-fpm`, `start.sh` and `nginx.conf` for the old API, `Dockerfile.admin` for the old admin, `Dockerfile.db` for the old database with the fixed clock, which docker-compose.yml builds for `legacy-db`, `clock/now` for the fixed clock and `label.sql` for the one label. `front.mjs` is the sign-in front that the screens' serve command starts. The legacy services are named under `docker-compose.yml`.
- `docs/PARITY.md`: the coverage list, with one row per behavior of the old admin.
- `architecture/`: one process file for each process in Part 3.
- `scripts/checks/`: the checks. `all.mjs` runs every check of `.swarmloop.json` whose `services` is `[]`, in order, and prints and leaves out the others: CI runs those in the job that has their services up (`legacy-smoke`, which has no `services` key, and `legacy-recording`, which names its services, both in the `legacy` job). It does not run the audit, which CI runs as its own step. `cli.mjs` sets the exit code, and `map.mjs` reads this page's folders and section areas. `structure.mjs` checks the folder shape, `secrets.mjs` the secrets and the lockfile, and `audit.mjs` the holes of npm audit. `smoke.mjs` starts the built server as the image does. When the server ends before its page answers, its problem line gives its exit code or signal and the end of its error output, marked when its start was cut; a start that finds its port taken (`EADDRINUSE`) starts again on another port within the same answer limit. `legacy-smoke.mjs` judges that the old admin's pages answer from the fixed data, signed out on the sign-in page and signed in as demo on the others. It reads the day the admin serves from the `Date` header of the latest document of the sign-in page's answer, before any other page is opened, and of the last page's answer after the loop; a wrong or unreadable day is then the one problem it returns, `legacy-admin serves the day <day>, not <expected>`, or a line that says the header is missing. A page that ends at another path has a problem line that names the session cookies it holds and lacks, by name only, the document requests it made in order (path and status, a redirect as one more, each with the `Date` header the admin sent and the `iat` and `exp` of the token its request carried, never the token), and each API call it made with its status, or `no API call`. The user create and update pages expect exactly one refused API call, `GET /api/proxy/languages` with status 403, the languages list, which the demo user cannot read; any other refused call, or none, is a problem, and a problem names the method, path and status of the call. `legacy-smoke.mjs` also reads the day of `legacy-db` (`select current_date`) with the days of `legacy-php` and `legacy-admin`; each must be the fixed day, or the check stops at that problem. `parity-session.mjs` (`npm run legacy-recording`) is the session check on the real old system, after the snapshot is restored and with the recorder of the parity suite (the same browser opener and recording address): signed out, `/dashboard` shows the sign-in page; signed in as demo, the sign-in lands on `/dashboard` and the chart's last day is the fixed day; the admin's own sign-out control returns to the sign-in page, and `/dashboard` then shows it again; and the demo user's `/user/create` gets the 403 of the languages list. Each failing point is its own problem. `browser.mjs` is the Playwright adapter of both: it opens the pages on the run's renderer when `SWARMLOOP_CDP_URL` is set, and on a browser of its own otherwise.
- `test/support/`: `tree.ts`, the one helper that makes a temporary tree for a proof, under `.proof-tmp/`; `legacy.ts`, a fake HTTP server that a proof starts as the services call; and `workflow.ts`, which reads one job of a workflow file.
- `test/proofs/`: one proof for each check and rule, with `fixtures/` for the smoke check's servers. `lint.spec.ts` covers format and lint, `toolchain.spec.ts` the type check, the tests and the build, `shape.spec.ts` the modules, boundaries and unused code, `supply-chain.spec.ts` the secrets, the audit and the CI step that runs it, `running.spec.ts` the smoke check, and `architecture.spec.ts` the architecture section. `legacy-services.spec.ts` covers the pins, the legacy services, the screens, the admin's threaded clock build and the database image's clock, `harness.spec.ts` the settings, the clock, the pages and the restore, `browser.spec.ts` the page address that the browser opens (`pageAddress`), the session cookie names a page reports (`sessionCookieNames`), the token claims of a request (`tokenClaims`) and the documents a page loads with those claims (`watchApi`), `legacy-smoke.spec.ts` the judgement of the smoke check, `legacy-front.spec.ts` the front of the screens, and `ci.spec.ts` that every declared check runs in a CI job, and the legacy job and the domain test.
- `traefik/`: `traefik.yml`, the static configuration of Traefik, and `dynamic/routes.yml`, its one route from `DOMAIN` to the dashboard.
- `.github/`: `workflows/ci.yml`, the CI workflow, and the two CI-only files of the domain test, `compose.domain-test.yaml` and `traefik-test-tls.yml`. The CI `checks` job runs every check of `all.mjs`, then `npm run audit` as its own blocking step, because the audit needs a network and a run's checks step has none. The CI `compose` job starts the dashboard, restarts it on its kept volumes and checks the domain routes; its domain test publishes traefik on free loopback ports, reads them with `docker compose port`, and prints the listeners on ports 80 and 443 only after a failed domain start. The CI `legacy` job checks out the old API and the old admin at their pinned commits, starts `legacy-admin` and `legacy-mail` with their dependencies (`legacy-db` is built from `parity/legacy/Dockerfile.db`), runs `npm run legacy-smoke`, removes the services with their volumes, starts them again, runs the smoke check a second time and then `npm run legacy-recording`.

Root files:

- `docker-compose.yml`: `docker compose up` in a fresh clone starts the whole system with demo data and a demo login, at one public address: admin at `/`, API under `/api`. The one setting that changes the address is `PUBLIC_URL`. The old system is in the same file under the profile `legacy`: `legacy-db`, `legacy-php`, `legacy-web`, `legacy-mail` and `legacy-admin`, started only with `docker compose --profile legacy up --wait`. A plain up leaves them out. `legacy-db` is built from `parity/legacy/Dockerfile.db` with the fixed clock.
- `legacy-pins.json`: the address and commit of the old API (inshop-crm-api) and of the old admin (inshop-crm-admin), which the legacy services build from and the CI `legacy` job checks out.
- `LICENSE`: MIT, with the old admin's copyright line.
- `README.md`: its first line says it was rewritten from the old one by swarmloop (https://github.com/swarmloop/swarmloop) and that every change is in the pull requests. It links inshop-crm-server and the parity report, and it shows an old and a new screen side by side.
- `package.json` and `package-lock.json`: the packages and the scripts of the checks. The lockfile is made by npm.
- `tsconfig.json`: the strict TypeScript settings of `src/`, `test/` and the root configs. `next.config.ts` sets the standalone output that the image runs.
- `vitest.config.ts`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `knip.json`, `.dependency-cruiser.cjs`, `.secretlintrc.json` and `.secretlintignore`: the settings of the checks.
- `.swarmloop.json`: the checks, each with its command and the services it needs (`services`: `[]` for none, and no key for all of them), the services of the run and its screens, and the `architecture` section that names each rule's check and proof.
- `AGENTS.md`: the rules for every change, which a check or a reviewer reads.
- `Dockerfile` and `.dockerignore`: the dashboard image, a build of the standalone output that runs as the node user.
- `.env.example`: every setting with its meaning and no real value.
- `.gitignore`: the files that are not committed, such as `node_modules`, `.next` and `.env`.
- `ARCHITECTURE.md`: this map.

### Run environment

The run environment is `.swarmloop/Dockerfile` (the image: Node.js 26 LTS on `node:26-bookworm-slim`, with `ca-certificates` and `git`) and `.swarmloop.json` (the image, the setup command and the cache kept between runs).

Rule: the image build and the setup command must succeed from the head of the branch, even when the repository holds only a README. The setup command installs npm dependencies only when `package-lock.json` exists.

The services of the run are the legacy services of `docker-compose.yml`, declared under `services.use` of `.swarmloop.json`: `legacy-php` and `legacy-admin` take the code of their image at `/var/www`, and `legacy-db`, `legacy-web` and `legacy-mail` take none. No service names a repository, a commit or a `clock` key. `legacy-php` and `legacy-admin` keep the fixed clock of their own images. `legacy-db` gets its fixed clock from compose: it is built from `parity/legacy/Dockerfile.db`, mounts `parity/legacy/clock` read-only at `/parity/clock`, and sets `FAKETIME_TIMESTAMP_FILE` to `/parity/clock/now`; it has no `user` key, so its server runs as `postgres` from its first process. `legacy-db` loads `parity/snapshot.sql` and `parity/legacy/label.sql` at its first start, so the screens see the fixed data. The `screens` of `.swarmloop.json` are served by their `serve` command, `node parity/legacy/front.mjs`, at its `url` (`http://localhost:3100`), in the light scheme, with one screen for each page of `parity/pages.mjs` at 1440x900 and 390x844, except `user-create` and `user-update`. The renderer fails a page whose call is refused, and the old API refuses the languages list on both user forms, so those two are kept out of `screens`; `legacy-smoke` still opens both and expects exactly that refusal. The front (`parity/legacy/front.mjs`) is the one path the screens take to the old admin: it signs in to the old API as demo, adds the session cookies and the Bearer token to the old admin's requests, and signs the sign-in page out. It reaches the old admin and the old API at `legacy-admin` and `legacy-web` on the compose network unless `LEGACY_ADMIN_URL` and `LEGACY_API_URL` name others. The screens run on the renderer's own clock, and the front's token does not depend on it. The screens format has no key for the demo sign-in or the browser time, so the file does not declare them. The `legacy-smoke` check runs on the renderer of the run (`browser: true`), sets the fixed time through its browser connection and signs in through the admin's form. In a run it reaches the old admin through the front, which is `SWARMLOOP_APP_URL`; in CI it goes to `legacy-admin` directly. The `legacy-recording` check never takes the front: it records the session through `recordingUrl` (`legacy-admin` on the compose network in a run, the published port in CI), so signing in, signing out and each user's rights are the old admin's own.

## Part 3: processes

- [Sign-in and shell](architecture/sign-in-and-shell.md): the sign-in page, the session and the shell (page frame, menu and footer).
- [Dictionaries](architecture/dictionaries.md): country, contact type, project type, project status, task status and label.
- [Clients with contacts and addresses](architecture/clients.md): client, contact and address.
- [Users and groups](architecture/users-and-groups.md): user and group, with their rights.
- [Projects, tasks and documents](architecture/projects-tasks-documents.md): project, task and document.
- [Dashboard](architecture/dashboard.md): `/dashboard`.
- [Calendar and history](architecture/calendar-and-history.md): `/calendar` and `/history`.
- [Parity suite](architecture/parity.md): recording, replay, comparison, report, and the coverage list (`docs/PARITY.md` with one file per area under `docs/parity/screens/`).

## Part 4: decisions

1. **App Router** (2026-12-27). Next.js with the App Router. Reason: the old page paths map to routes, and the Next.js server is where the token is added to API calls.
2. **One table, one set of form fields and one page frame** (2026-12-27). Reason: a section names only its columns and fields, so all sections share one layout and one set of behaviors.
3. **Client generated from the API description** (2026-12-27). Reason: the types and hooks follow the API, so they cannot drift from it, and no type is written by hand as `any`.
4. **Token in an httpOnly cookie, added by the server** (2026-12-27). Reason: no browser script can read the sign-in token.
5. **One language file** (2026-12-27). Reason: all screen texts sit in one place, so they can be compared with the old admin's texts.
6. **Only free packages** (2026-12-27). Reason: the project needs no paid license, so MUI X Pro and Premium are not used.
7. **Parity records kept in this repository** (2026-12-27). Reason: the old screens and the parity report are reviewed beside the code that must match them.
8. **Old page paths kept** (2026-12-27). Reason: the links and bookmarks of the old admin keep working.
9. **Audit in CI** (2026-12-27). Reason: the audit needs a network and a run's checks step has none, so `npm run audit` runs as its own blocking step of the CI `checks` job, and `node scripts/checks/all.mjs` does not run it.
10. **The old system runs as services of this repository** (2026-12-27). Reason: the parity records compare the new screens with the old admin, which needs the old API and admin running. Their services are in `docker-compose.yml` under the profile `legacy`, so a plain `docker compose up` stays the dashboard alone.
11. **Fixed data and fixed clock for the old system** (2026-12-27). Reason: the screens must be the same on every run. The snapshot and one label load at the first start, and the old admin checks its token's expiry against the browser's clock, so the `legacy-smoke` browser runs at the services' fixed time (decision 12 covers the screens). The database has the fixed clock too (2026-12-28): `legacy-db` is built from `parity/legacy/Dockerfile.db`, reads `/parity/clock/now` through libfaketime, and runs as `postgres` from its first process, since a root entrypoint would create the libfaketime semaphore that postgres cannot open. The old statistics take their days from the database's `current_date`, so the dashboard chart ends on the fixed date, which `legacy-smoke` and `legacy-recording` prove. The date is not normalised away. The admin's clock is libfaketime v0.9.8, built from source on the node:10 image: v0.9.10 does not compile there (a conflicting `gettimeofday` type, an error), and v0.9.8 does, with its Makefile as it is. The admin preloads the threaded build, `libfaketimeMT.so.1`, which the same Makefile makes: Node runs several threads, and the single-thread build races on one unlocked static buffer under `FAKETIME_NO_CACHE=1`. After the race the server keeps the real date, so the old admin's token guard sends its pages to `/`. This is the owner's finding, not one reproduced in the run that made this change. The image build and legacy-smoke's check of the admin's day from its `Date` header are the proof.
12. **The screens are served by the sign-in front** (2026-12-27). Reason: the screens format has no key for a demo sign-in, and the old admin reads its session from cookies and checks its token against the browser's clock. The screens' serve command, `node parity/legacy/front.mjs` on port 3100, adds the session and the token to the old admin's requests and signs the sign-in page out, so the old admin and the browser stay unchanged. The front has no service of its own.
