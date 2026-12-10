# Caddie frontend (SvelteKit)

SvelteKit app for Caddie. Local development runs on the host (Node + Vite); production builds use Docker under `docker/app/prod/`.

## Prerequisites

- Node.js 26+ (see [`.node-version`](.node-version))
- Optional: Docker for prod deploy or backing services on `caddie_network`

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
