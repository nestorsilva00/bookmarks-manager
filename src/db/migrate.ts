import type Database from "better-sqlite3";
import { getCollectionColor, getCollectionIcon } from "../bookmarks/bookmarkMetadata.js";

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
      created_at TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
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

  if (!hasColumn(sqlite, "collections", "sort_order")) {
    sqlite.exec("ALTER TABLE collections ADD COLUMN sort_order INTEGER");
  }

  const collectionsNeedingOrder = sqlite
    .prepare(
      `
        SELECT name
        FROM collections
        WHERE sort_order IS NULL OR sort_order = 0
        ORDER BY created_at, name
      `,
    )
    .all() as Array<{ name: string }>;

  const updateSortOrder = sqlite.prepare(
    "UPDATE collections SET sort_order = ? WHERE name = ?",
  );

  for (const [index, collection] of collectionsNeedingOrder.entries()) {
    updateSortOrder.run(index, collection.name);
  }

  const storedCollections = sqlite
    .prepare(
      `
        SELECT name, color, icon, sort_order AS sortOrder
        FROM collections
        ORDER BY sort_order, created_at, name
      `,
    )
    .all() as Array<{
      color: null | string;
      icon: null | string;
      name: string;
      sortOrder: number;
    }>;

  const updateCollectionAppearance = sqlite.prepare(
    "UPDATE collections SET color = ?, icon = ? WHERE name = ?",
  );

  for (const [index, collection] of storedCollections.entries()) {
    const resolvedColor = collection.color ?? getCollectionColor(collection.name, index);
    const resolvedIcon = collection.icon ?? getCollectionIcon(collection.name);

    if (
      resolvedColor !== collection.color
      || resolvedIcon !== collection.icon
    ) {
      updateCollectionAppearance.run(resolvedColor, resolvedIcon, collection.name);
    }
  }
}
