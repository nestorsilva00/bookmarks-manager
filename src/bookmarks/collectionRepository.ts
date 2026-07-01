import { asc, desc, eq } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type * as schema from "../db/schema.js";
import { collections } from "../db/schema.js";
import { getCollectionColor, getCollectionIcon } from "./bookmarkMetadata.js";
import type { CollectionRepository, StoredCollection } from "./types.js";

type Database = BetterSQLite3Database<typeof schema>;

function getNextSortOrder(db: Database): number {
  const lastCollection = db
    .select({ sortOrder: collections.sortOrder })
    .from(collections)
    .orderBy(desc(collections.sortOrder))
    .get();

  return (lastCollection?.sortOrder ?? -1) + 1;
}

export function createCollectionRepository(db: Database): CollectionRepository {
  return {
    list() {
      return db
        .select({
          color: collections.color,
          icon: collections.icon,
          name: collections.name,
          createdAt: collections.createdAt,
          sortOrder: collections.sortOrder,
        })
        .from(collections)
        .orderBy(asc(collections.sortOrder), asc(collections.createdAt), asc(collections.name))
        .all();
    },

    findByName(name: string) {
      const collection = db
        .select({
          color: collections.color,
          icon: collections.icon,
          name: collections.name,
          createdAt: collections.createdAt,
          sortOrder: collections.sortOrder,
        })
        .from(collections)
        .where(eq(collections.name, name))
        .get();

      return (collection as StoredCollection | undefined) ?? null;
    },

    insert(collection: StoredCollection) {
      db.insert(collections)
        .values({
          color: collection.color,
          icon: collection.icon,
          name: collection.name,
          createdAt: collection.createdAt,
          sortOrder: collection.sortOrder,
        })
        .onConflictDoNothing()
        .run();

      return this.findByName(collection.name);
    },

    ensure(name: string, createdAt = new Date().toISOString()) {
      const existingCollection = this.findByName(name);

      if (existingCollection) {
        if (existingCollection.color && existingCollection.icon) {
          return;
        }

        db.update(collections)
          .set({
            color: existingCollection.color ?? getCollectionColor(name, existingCollection.sortOrder),
            icon: existingCollection.icon ?? getCollectionIcon(name),
          })
          .where(eq(collections.name, name))
          .run();

        return;
      }

      const sortOrder = getNextSortOrder(db);

      db.insert(collections)
        .values({
          color: getCollectionColor(name, sortOrder),
          icon: getCollectionIcon(name),
          name,
          createdAt,
          sortOrder,
        })
        .onConflictDoNothing()
        .run();
    },

    remove(name: string) {
      db.delete(collections)
        .where(eq(collections.name, name))
        .run();
    },

    reorder(names: string[]) {
      for (const [index, name] of names.entries()) {
        db.update(collections)
          .set({ sortOrder: index })
          .where(eq(collections.name, name))
          .run();
      }
    },

    update(currentName: string, collection: Pick<StoredCollection, "color" | "icon" | "name">) {
      db.update(collections)
        .set({
          color: collection.color,
          icon: collection.icon,
          name: collection.name,
        })
        .where(eq(collections.name, currentName))
        .run();

      return this.findByName(collection.name);
    },
  };
}
