import type { MarklyApplication } from "../bookmarks/types.js";
import { createBookmarkRepository } from "../bookmarks/bookmarkRepository.js";
import { createBookmarkService } from "../bookmarks/bookmarkService.js";
import { seedBookmarks } from "../bookmarks/seedBookmarks.js";
import { createDatabase } from "../db/client.js";
import { runMigrations } from "../db/migrate.js";

interface CreateApplicationOptions {
  dbPath?: string;
}

export function createApplication({
  dbPath,
}: CreateApplicationOptions = {}): MarklyApplication {
  const database = createDatabase({ dbPath });

  runMigrations(database.sqlite);

  const bookmarkRepository = createBookmarkRepository(database.db);
  seedBookmarks(bookmarkRepository);

  return {
    bookmarks: createBookmarkService({ repository: bookmarkRepository }),
    dbPath: database.dbPath,
    close: database.close,
  };
}
