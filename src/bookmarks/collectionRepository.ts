import { asc, eq } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type * as schema from "../db/schema.js";
import { collections } from "../db/schema.js";
import type { CollectionRepository, StoredCollection } from "./types.js";

type Database = BetterSQLite3Database<typeof schema>;

export function createCollectionRepository(db: Database): CollectionRepository {
  return {
    list() {
      return db
        .select({
          color: collections.color,
          icon: collections.icon,
          name: collections.name,
          createdAt: collections.createdAt,
        })
        .from(collections)
        .orderBy(asc(collections.createdAt), asc(collections.name))
        .all();
    },

    findByName(name: string) {
      const collection = db
        .select({
          color: collections.color,
          icon: collections.icon,
          name: collections.name,
          createdAt: collections.createdAt,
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
        })
        .onConflictDoNothing()
        .run();

      return this.findByName(collection.name);
    },

    ensure(name: string, createdAt = new Date().toISOString()) {
      db.insert(collections)
        .values({
          name,
          createdAt,
        })
        .onConflictDoNothing()
        .run();
    },

    remove(name: string) {
      db.delete(collections)
        .where(eq(collections.name, name))
        .run();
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
