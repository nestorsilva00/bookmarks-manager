import type { MarklyApplication } from "../bookmarks/types.js";
import { createBookmarkRepository } from "../bookmarks/bookmarkRepository.js";
import { createCollectionRepository } from "../bookmarks/collectionRepository.js";
import { createBookmarkService } from "../bookmarks/bookmarkService.js";
import { seedBookmarks } from "../bookmarks/seedBookmarks.js";
import { createDatabase } from "../db/client.js";
import { runMigrations } from "../db/migrate.js";
import { createLlmSettingsRepository } from "../llm/llmSettingsRepository.js";
import { createLlmSettingsService } from "../llm/llmSettingsService.js";

interface CreateApplicationOptions {
  dbPath?: string;
}

export function createApplication({
  dbPath,
}: CreateApplicationOptions = {}): MarklyApplication {
  const database = createDatabase({ dbPath });

  runMigrations(database.sqlite);

  const collectionRepository = createCollectionRepository(database.db);
  const bookmarkRepository = createBookmarkRepository(database.db);
  const llmSettingsRepository = createLlmSettingsRepository(database.db);
  seedBookmarks({
    bookmarkRepository,
    collectionRepository,
  });

  return {
    bookmarks: createBookmarkService({
      bookmarkRepository,
      collectionRepository,
    }),
    llmSettings: createLlmSettingsService(llmSettingsRepository),
    dbPath: database.dbPath,
    close: database.close,
  };
}
