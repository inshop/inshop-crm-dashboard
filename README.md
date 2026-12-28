Rewritten from inshop-crm-admin by swarmloop (https://github.com/swarmloop/swarmloop); every change is in the pull requests.

# inshop-crm-dashboard

The admin of inshop CRM, rewritten with Next.js (App Router), React, Material UI and TypeScript. It talks to the API of [inshop-crm-server](https://github.com/inshop/inshop-crm-server), which it starts with the database in the same compose file.

So far the start page draws nothing: the screens are built one area at a time, as [ARCHITECTURE.md](ARCHITECTURE.md) describes.

## Run it

With Docker, which is the first way to run it:

```sh
docker compose up --wait
```

The dashboard is published on `APP_PORT` (3000 by default), at http://localhost:3000. Its public address is `PUBLIC_URL`: it follows `DOMAIN` when that is set, and is http://localhost:3000 otherwise. No code reads it yet.

To serve it over HTTPS under a domain, set `DOMAIN` and start the domain profile:

```sh
DOMAIN=example.com docker compose --profile domain up --wait
```

The settings are listed in [.env.example](.env.example).

## Checks

```sh
npm ci
npm run format      # Prettier, in check mode
npm run lint        # ESLint with typescript-eslint, strict and type-checked
npm run typecheck   # TypeScript 7 type check
npm test            # Vitest, in random order
npm run build       # Next.js build, standalone output
npm run modules     # folder and section shape
npm run boundaries  # import rules of the architecture map
npm run unused      # unused files and exports
npm run secrets     # secretlint, and the lockfile
npm run audit       # high and critical holes that have a fix
npm run smoke       # the built server started as the image starts it
npm run legacy-smoke  # the old admin's pages, with the legacy services up (see below)
```

`node scripts/checks/all.mjs` runs every check listed in `.swarmloop.json`, in order, as CI does, except the `legacy-*` checks. They need the old system's services: `docker compose --profile legacy up --wait legacy-admin legacy-mail`, then `npm run legacy-smoke`. It does not run `npm run audit`: CI runs the audit as its own blocking step, because the audit needs a network and a run's checks step has none.
