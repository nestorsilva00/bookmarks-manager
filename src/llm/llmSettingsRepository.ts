import { eq } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type * as schema from "../db/schema.js";
import { llmSettings } from "../db/schema.js";
import type { LlmSettingsRepository, StoredLlmSettings } from "./types.js";

type Database = BetterSQLite3Database<typeof schema>;

export const llmSettingsId = "default";

export const defaultStoredLlmSettings: StoredLlmSettings = {
  id: llmSettingsId,
  enabled: false,
  provider: "openai",
  openaiApiKey: null,
  openaiBaseUrl: "https://api.openai.com/v1",
  openaiModel: "",
  openaiOrganization: "",
  openaiProject: "",
  ollamaBaseUrl: "http://127.0.0.1:11434",
  ollamaModel: "",
  updatedAt: null,
};

export function createLlmSettingsRepository(db: Database): LlmSettingsRepository {
  function findSettings(): StoredLlmSettings | null {
    const settings = db
      .select()
      .from(llmSettings)
      .where(eq(llmSettings.id, llmSettingsId))
      .get();

    return (settings as StoredLlmSettings | undefined) ?? null;
  }

  return {
    get() {
      db.insert(llmSettings)
        .values(defaultStoredLlmSettings)
        .onConflictDoNothing()
        .run();

      return findSettings() ?? defaultStoredLlmSettings;
    },

    save(settings: StoredLlmSettings) {
      db.insert(llmSettings)
        .values(settings)
        .onConflictDoUpdate({
          target: llmSettings.id,
          set: {
            enabled: settings.enabled,
            provider: settings.provider,
            openaiApiKey: settings.openaiApiKey,
            openaiBaseUrl: settings.openaiBaseUrl,
            openaiModel: settings.openaiModel,
            openaiOrganization: settings.openaiOrganization,
            openaiProject: settings.openaiProject,
            ollamaBaseUrl: settings.ollamaBaseUrl,
            ollamaModel: settings.ollamaModel,
            updatedAt: settings.updatedAt,
          },
        })
        .run();

      return findSettings() ?? settings;
    },
  };
}
