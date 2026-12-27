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
- `parity/`: the parity suite and the records of the old screens and their parity report. The screen areas are in `parity/screens/<area>/`.
- `docs/PARITY.md`: the coverage list, with one row per behavior of the old admin.
- `architecture/`: one process file for each process in Part 3.
- `scripts/checks/`: the checks. `all.mjs` runs every check of `.swarmloop.json`, in order, and not the audit, which CI runs as its own step. `cli.mjs` sets the exit code, and `map.mjs` reads this page's folders and section areas. `structure.mjs` checks the folder shape, `secrets.mjs` the secrets and the lockfile, and `audit.mjs` the holes of npm audit. `smoke.mjs` starts the built server as the image does.
- `test/support/tree.ts`: the one helper that makes a temporary tree for a proof, under `.proof-tmp/`.
- `test/proofs/`: one proof for each check and rule, with `fixtures/` for the smoke check's servers. `lint.spec.ts` covers format and lint, `toolchain.spec.ts` the type check, the tests and the build, `shape.spec.ts` the modules, boundaries and unused code, `supply-chain.spec.ts` the secrets, the audit and the CI step that runs it, `running.spec.ts` the smoke check, and `architecture.spec.ts` the architecture section.
- `traefik/`: `traefik.yml`, the static configuration of Traefik, and `dynamic/routes.yml`, its one route from `DOMAIN` to the dashboard.
- `.github/`: `workflows/ci.yml`, the CI workflow, and the two CI-only files of the domain test, `compose.domain-test.yaml` and `traefik-test-tls.yml`. The CI `checks` job runs every check of `all.mjs`, then `npm run audit` as its own blocking step, because the audit needs a network and a run's checks step has none.

Root files:

- `docker-compose.yml`: `docker compose up` in a fresh clone starts the whole system with demo data and a demo login, at one public address: admin at `/`, API under `/api`. The one setting that changes the address is `PUBLIC_URL`.
- `LICENSE`: MIT, with the old admin's copyright line.
- `README.md`: its first line says it was rewritten from the old one by swarmloop (https://github.com/swarmloop/swarmloop) and that every change is in the pull requests. It links inshop-crm-server and the parity report, and it shows an old and a new screen side by side.
- `package.json` and `package-lock.json`: the packages and the scripts of the checks. The lockfile is made by npm.
- `tsconfig.json`: the strict TypeScript settings of `src/`, `test/` and the root configs. `next.config.ts` sets the standalone output that the image runs.
- `vitest.config.ts`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `knip.json`, `.dependency-cruiser.cjs`, `.secretlintrc.json` and `.secretlintignore`: the settings of the checks.
- `.swarmloop.json`: the checks, each with its command, and the `architecture` section that names each rule's check and proof.
- `AGENTS.md`: the rules for every change, which a check or a reviewer reads.
- `Dockerfile` and `.dockerignore`: the dashboard image, a build of the standalone output that runs as the node user.
- `.env.example`: every setting with its meaning and no real value.
- `.gitignore`: the files that are not committed, such as `node_modules`, `.next` and `.env`.
- `ARCHITECTURE.md`: this map.

### Run environment

The run environment is `.swarmloop/Dockerfile` (the image: Node.js 26 LTS on `node:26-bookworm-slim`, with `ca-certificates` and `git`) and `.swarmloop.json` (the image, the setup command and the cache kept between runs).

Rule: the image build and the setup command must succeed from the head of the branch, even when the repository holds only a README. The setup command installs npm dependencies only when `package-lock.json` exists.

## Part 3: processes

- [Sign-in and shell](architecture/sign-in-and-shell.md): the sign-in page, the session and the shell (page frame, menu and footer).
- [Dictionaries](architecture/dictionaries.md): country, contact type, project type, project status, task status and label.
- [Clients with contacts and addresses](architecture/clients.md): client, contact and address.
- [Users and groups](architecture/users-and-groups.md): user and group, with their rights.
- [Projects, tasks and documents](architecture/projects-tasks-documents.md): project, task and document.
- [Dashboard](architecture/dashboard.md): `/dashboard`.
- [Calendar and history](architecture/calendar-and-history.md): `/calendar` and `/history`.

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
