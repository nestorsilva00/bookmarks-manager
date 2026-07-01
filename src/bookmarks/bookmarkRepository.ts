import { asc, desc, eq, like, or } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type * as schema from "../db/schema.js";
import { bookmarkTags, bookmarks } from "../db/schema.js";
import type { Bookmark, BookmarkListOptions, BookmarkRepository } from "./types.js";

type Database = BetterSQLite3Database<typeof schema>;

interface BookmarkRow {
  id: string;
  title: string;
  url: string;
  collection: string;
  preview: string;
  imageUrl: string | null;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  tag: string | null;
}

function hydrateBookmarks(rows: BookmarkRow[]): Bookmark[] {
  const byId = new Map<string, Bookmark>();

  for (const row of rows) {
    if (!byId.has(row.id)) {
      byId.set(row.id, {
        id: row.id,
        title: row.title,
        url: row.url,
        collection: row.collection,
        preview: row.preview,
        imageUrl: row.imageUrl,
        isFavorite: Boolean(row.isFavorite),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        tags: [],
      });
    }

    if (row.tag) {
      byId.get(row.id)?.tags.push(row.tag);
    }
  }

  return [...byId.values()];
}

export function createBookmarkRepository(db: Database): BookmarkRepository {
  const selectBookmarkRows = () => ({
    id: bookmarks.id,
    title: bookmarks.title,
    url: bookmarks.url,
    collection: bookmarks.collection,
    preview: bookmarks.preview,
    imageUrl: bookmarks.imageUrl,
    isFavorite: bookmarks.isFavorite,
    createdAt: bookmarks.createdAt,
    updatedAt: bookmarks.updatedAt,
    tag: bookmarkTags.tag,
  });

  return {
    count() {
      return db.select({ id: bookmarks.id }).from(bookmarks).all().length;
    },

    countByCollection(collection) {
      return db
        .select({ id: bookmarks.id })
        .from(bookmarks)
        .where(eq(bookmarks.collection, collection))
        .all().length;
    },

    list({ query }: BookmarkListOptions = {}) {
      const normalizedQuery = query?.trim();
      const whereClause = normalizedQuery
        ? or(
            like(bookmarks.title, `%${normalizedQuery}%`),
            like(bookmarks.url, `%${normalizedQuery}%`),
            like(bookmarks.collection, `%${normalizedQuery}%`),
            like(bookmarkTags.tag, `%${normalizedQuery}%`),
          )
        : undefined;

      let baseQuery = db
        .select(selectBookmarkRows())
        .from(bookmarks)
        .leftJoin(bookmarkTags, eq(bookmarks.id, bookmarkTags.bookmarkId))
        .$dynamic();

      if (whereClause) {
        baseQuery = baseQuery.where(whereClause);
      }

      const rows = baseQuery.orderBy(desc(bookmarks.createdAt), asc(bookmarkTags.tag)).all();

      return hydrateBookmarks(rows);
    },

    findById(id: string) {
      const rows = db
        .select(selectBookmarkRows())
        .from(bookmarks)
        .leftJoin(bookmarkTags, eq(bookmarks.id, bookmarkTags.bookmarkId))
        .where(eq(bookmarks.id, id))
        .orderBy(asc(bookmarkTags.tag))
        .all();

      return hydrateBookmarks(rows)[0] ?? null;
    },

    insert(bookmark: Bookmark) {
      db.insert(bookmarks)
        .values({
          id: bookmark.id,
          title: bookmark.title,
          url: bookmark.url,
          collection: bookmark.collection,
          preview: bookmark.preview ?? "default",
          imageUrl: bookmark.imageUrl ?? null,
          isFavorite: Boolean(bookmark.isFavorite),
          createdAt: bookmark.createdAt,
          updatedAt: bookmark.updatedAt,
        })
        .onConflictDoNothing()
        .run();

      for (const tag of bookmark.tags ?? []) {
        db.insert(bookmarkTags)
          .values({
            bookmarkId: bookmark.id,
            tag,
          })
          .onConflictDoNothing()
          .run();
      }

      return this.findById(bookmark.id);
    },

    remove(id: string) {
      const bookmark = this.findById(id);

      if (!bookmark) {
        return null;
      }

      db.delete(bookmarks)
        .where(eq(bookmarks.id, id))
        .run();

      return bookmark;
    },

    reassignCollection(currentName, nextName) {
      const movedBookmarkCount = this.countByCollection(currentName);

      if (movedBookmarkCount === 0) {
        return 0;
      }

      db.update(bookmarks)
        .set({
          collection: nextName,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(bookmarks.collection, currentName))
        .run();

      return movedBookmarkCount;
    },

    setFavorite(id: string, isFavorite: boolean) {
      db.update(bookmarks)
        .set({
          isFavorite: Boolean(isFavorite),
          updatedAt: new Date().toISOString(),
        })
        .where(eq(bookmarks.id, id))
        .run();

      return this.findById(id);
    },
  };
}
