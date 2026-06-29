# Markly

Local-only bookmarks manager with a shared React interface, SQLite persistence,
Drizzle ORM, a localhost web API, and an Electron desktop shell.

## Architecture

- `src/App.tsx` and `src/components/` contain the shared renderer UI.
- `src/api/` selects the runtime adapter:
  - Electron uses the secure preload bridge.
  - Local web uses the localhost HTTP API.
- `src/app/` composes the application services.
- `src/bookmarks/` owns bookmark repository/service logic.
- `src/db/` owns SQLite, Drizzle schema, and bootstrap migrations.
- `src/server/` exposes the local HTTP API for browser and desktop deployment.
- `electron/` owns the desktop main process and preload bridge. It compiles to
  `dist-electron/` and proxies to
  the local API so native SQLite modules stay in one Node runtime.

The React UI does not import database or Electron modules directly.

## Commands

```bash
npm run dev
```

Runs the local web version:

- UI: `http://127.0.0.1:5173`
- API: `http://127.0.0.1:3333`
- DB: `./data/bookmarks.sqlite`

```bash
npm run desktop:dev
```

Runs the Electron desktop shell against the shared Vite renderer. Electron stores
data through the same local API used by the browser version. Set
`MARKLY_DB_PATH` to choose the SQLite file.

```bash
npm run build
```

Builds the shared renderer for production.

## Database

The initial schema is defined in `src/db/schema.ts` and bootstrapped at runtime
from `src/db/migrate.ts`. Drizzle Kit is configured in `drizzle.config.ts` for
future generated migrations.
