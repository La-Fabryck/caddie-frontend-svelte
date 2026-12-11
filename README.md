# Caddie frontend (SvelteKit)

SvelteKit app for Caddie. Local development runs on the host (Node + Vite). Tests and production builds use Docker (`docker/app/test/`, `docker/app/prod/`).

## Prerequisites

- Node.js 26+ (see [`.node-version`](.node-version))
- Make
- Docker, for `make test` and the production stack. `npm run dev` does not need it.

## Developing

```sh
npm ci
cp .env.sample .env   # required for dev; VITE_BACKEND_URL is read via loadEnv in vite.config.ts
npm run dev           # Vite on :5173; /api proxied to VITE_BACKEND_URL
```

`npm run dev` runs Vite and `svelte-check --watch` in parallel.

Format and lint:

```sh
npm run format   # oxfmt --write . && eslint --fix .
npm run lint     # oxfmt --check . && eslint .
```

Use the [Oxc VS Code extension](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode) for format-on-save and [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint) for lint fixes on save (see [`.vscode/settings.json`](.vscode/settings.json)).

Git hooks ([Lefthook](https://github.com/evilmartians/lefthook), [`lefthook.yml`](lefthook.yml)): pre-commit runs **oxfmt** then **eslint** on staged files (`stage_fixed`), in parallel with **typecheck**. Hooks install via lefthook’s postinstall on `npm ci` / `npm install` (`allowScripts.lefthook`: `true`).

## Tests

Behavior tests run in Microsoft’s Playwright image ([`docker/app/test/compose.yml`](docker/app/test/compose.yml)). `make test` sets the image tag from the `playwright` version in `package-lock.json`. Chromium and its system libraries stay in that image.

```sh
make test
```

`make doctor-test` typechecks, lints, and builds on the host, then runs the same tests.

## Dependencies

```sh
make update
```

`make update` runs `update-dependencies`, then `update-lockfile`. The first is an interactive upgrade; each candidate has to pass `make doctor-test`. The second refreshes the lockfile, runs that same gate, and restores `package.json` and `package-lock.json` if the gate fails.

## Building

```sh
npm run build
npm run preview
```

## Production (Docker)

From the repo root:

```sh
./docker/app/prod/build.sh
```

Prod stack: `docker/app/prod/compose.yml` (app + nginx on port 8080).

## Domain language

User, list, subscriber, item, item type, and share link are defined once, in the API repo: [caddie-backend-nest/docs/glossary.md](https://github.com/La-Fabryck/caddie-backend-nest/blob/master/docs/glossary.md).

With both repos checked out side by side, that file is [`../caddie-backend-nest/docs/glossary.md`](../caddie-backend-nest/docs/glossary.md). The types in [`src/lib/response/`](src/lib/response) use those same names.
