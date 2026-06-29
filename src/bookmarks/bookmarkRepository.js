import { asc, desc, eq, like, or } from "drizzle-orm";
import { bookmarkTags, bookmarks } from "../db/schema.js";

function hydrateBookmarks(rows) {
  const byId = new Map();

  for (const row of rows) {
    if (!byId.has(row.id)) {
      byId.set(row.id, {
        id: row.id,
        title: row.title,
        url: row.url,
        collection: row.collection,
        preview: row.preview,
        isFavorite: Boolean(row.isFavorite),
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        tags: [],
      });
    }

    if (row.tag) {
      byId.get(row.id).tags.push(row.tag);
    }
  }

  return [...byId.values()];
}

export function createBookmarkRepository(db) {
  const selectBookmarkRows = () => ({
    id: bookmarks.id,
    title: bookmarks.title,
    url: bookmarks.url,
    collection: bookmarks.collection,
    preview: bookmarks.preview,
    isFavorite: bookmarks.isFavorite,
    createdAt: bookmarks.createdAt,
    updatedAt: bookmarks.updatedAt,
    tag: bookmarkTags.tag,
  });

  return {
    count() {
      return db.select({ id: bookmarks.id }).from(bookmarks).all().length;
    },

    list({ query } = {}) {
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
        .leftJoin(bookmarkTags, eq(bookmarks.id, bookmarkTags.bookmarkId));

      if (whereClause) {
        baseQuery = baseQuery.where(whereClause);
      }

      const rows = baseQuery.orderBy(desc(bookmarks.createdAt), asc(bookmarkTags.tag)).all();

      return hydrateBookmarks(rows);
    },

    findById(id) {
      const rows = db
        .select(selectBookmarkRows())
        .from(bookmarks)
        .leftJoin(bookmarkTags, eq(bookmarks.id, bookmarkTags.bookmarkId))
        .where(eq(bookmarks.id, id))
        .orderBy(asc(bookmarkTags.tag))
        .all();

      return hydrateBookmarks(rows)[0] ?? null;
    },

    insert(bookmark) {
      db.insert(bookmarks)
        .values({
          id: bookmark.id,
          title: bookmark.title,
          url: bookmark.url,
          collection: bookmark.collection,
          preview: bookmark.preview ?? "default",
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

    setFavorite(id, isFavorite) {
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
