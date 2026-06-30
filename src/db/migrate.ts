import type Database from "better-sqlite3";

function hasColumn(
  sqlite: Database.Database,
  tableName: string,
  columnName: string,
): boolean {
  const columns = sqlite
    .prepare(`PRAGMA table_info(${tableName})`)
    .all() as Array<{ name: string }>;

  return columns.some((column) => column.name === columnName);
}

export function runMigrations(sqlite: Database.Database): void {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS collections (
      name TEXT PRIMARY KEY,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      collection TEXT NOT NULL,
      preview TEXT NOT NULL DEFAULT 'default',
      is_favorite INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookmark_tags (
      bookmark_id TEXT NOT NULL,
      tag TEXT NOT NULL,
      PRIMARY KEY (bookmark_id, tag),
      FOREIGN KEY (bookmark_id) REFERENCES bookmarks(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_bookmarks_collection
      ON bookmarks(collection);

    CREATE INDEX IF NOT EXISTS idx_bookmarks_favorite
      ON bookmarks(is_favorite);

    CREATE INDEX IF NOT EXISTS idx_bookmark_tags_tag
      ON bookmark_tags(tag);

    CREATE INDEX IF NOT EXISTS idx_collections_created_at
      ON collections(created_at);

    INSERT OR IGNORE INTO collections (name, created_at)
    SELECT collection, MIN(created_at)
    FROM bookmarks
    GROUP BY collection;
  `);

  if (!hasColumn(sqlite, "collections", "color")) {
    sqlite.exec("ALTER TABLE collections ADD COLUMN color TEXT");
  }

  if (!hasColumn(sqlite, "collections", "icon")) {
    sqlite.exec("ALTER TABLE collections ADD COLUMN icon TEXT");
  }
}
