import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const collections = sqliteTable("collections", {
  name: text("name").primaryKey(),
  createdAt: text("created_at").notNull(),
  color: text("color"),
  icon: text("icon"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const llmSettings = sqliteTable("llm_settings", {
  id: text("id").primaryKey(),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(false),
  provider: text("provider", { enum: ["openai", "ollama"] }).notNull().default("openai"),
  openaiApiKey: text("openai_api_key"),
  openaiBaseUrl: text("openai_base_url").notNull().default("https://api.openai.com/v1"),
  openaiModel: text("openai_model").notNull().default(""),
  openaiOrganization: text("openai_organization").notNull().default(""),
  openaiProject: text("openai_project").notNull().default(""),
  ollamaBaseUrl: text("ollama_base_url").notNull().default("http://127.0.0.1:11434"),
  ollamaModel: text("ollama_model").notNull().default(""),
  updatedAt: text("updated_at"),
});

export const bookmarks = sqliteTable("bookmarks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  collection: text("collection").notNull(),
  preview: text("preview").notNull().default("default"),
  imageUrl: text("image_url"),
  isFavorite: integer("is_favorite", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const bookmarkTags = sqliteTable(
  "bookmark_tags",
  {
    bookmarkId: text("bookmark_id")
      .notNull()
      .references(() => bookmarks.id, { onDelete: "cascade" }),
    tag: text("tag").notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.bookmarkId, table.tag],
    }),
  ],
);
