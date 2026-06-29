import Database from "better-sqlite3";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import * as schema from "./schema.js";

const DEFAULT_DB_PATH = "data/bookmarks.sqlite";

export interface DatabaseContext {
  db: BetterSQLite3Database<typeof schema>;
  sqlite: Database.Database;
  dbPath: string;
  close(): void;
}

interface CreateDatabaseOptions {
  dbPath?: string;
}

export function resolveDatabasePath(dbPath = process.env.MARKLY_DB_PATH): string {
  return resolve(dbPath || DEFAULT_DB_PATH);
}

export function createDatabase({ dbPath }: CreateDatabaseOptions = {}): DatabaseContext {
  const resolvedDbPath = resolveDatabasePath(dbPath);

  mkdirSync(dirname(resolvedDbPath), { recursive: true });

  const sqlite = new Database(resolvedDbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  return {
    db: drizzle(sqlite, { schema }),
    sqlite,
    dbPath: resolvedDbPath,
    close: () => sqlite.close(),
  };
}
