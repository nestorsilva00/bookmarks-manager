import { randomUUID } from "node:crypto";
import {
  getCollectionColor,
  getCollectionIcon,
  getTagTone,
  navigationItems,
} from "./bookmarkMetadata.js";
import {
  normalizeBookmarkImageUrl,
  resolveBookmarkImageUrl,
} from "./bookmarkImageResolver.js";
import type {
  Bookmark,
  DeleteBookmarkResult,
  DeleteCollectionResult,
  BookmarkLibrary,
  BookmarkRepository,
  BookmarkService,
  Collection,
  CollectionRepository,
  CreateCollectionInput,
  CreateBookmarkInput,
  FilterTag,
  NavigationItem,
  ReorderCollectionsInput,
  StoredCollection,
  UpdateCollectionInput,
} from "./types.js";

function buildCollections(
  bookmarks: Bookmark[],
  storedCollections: StoredCollection[],
): Collection[] {
  const collectionCounts = new Map<string, number>();
  const orderedCollectionNames = storedCollections.map((collection) => collection.name);

  for (const bookmark of bookmarks) {
    collectionCounts.set(
      bookmark.collection,
      (collectionCounts.get(bookmark.collection) ?? 0) + 1,
    );
  }

  for (const collectionName of collectionCounts.keys()) {
    if (!orderedCollectionNames.includes(collectionName)) {
      orderedCollectionNames.push(collectionName);
    }
  }

  const storedCollectionMap = new Map(
    storedCollections.map((collection) => [collection.name, collection]),
  );

  return orderedCollectionNames.map((name, index) => {
    const storedCollection = storedCollectionMap.get(name);

    return {
      name,
      count: collectionCounts.get(name) ?? 0,
      color: storedCollection?.color ?? getCollectionColor(name, index),
      icon: storedCollection?.icon ?? getCollectionIcon(name),
    };
  });
}

function buildNavigation(bookmarks: Bookmark[]): NavigationItem[] {
  const favoriteCount = bookmarks.filter((bookmark) => bookmark.isFavorite).length;

  return navigationItems.map((item) => {
    if (item.label === "All Bookmarks") {
      return { ...item, count: bookmarks.length };
    }

    if (item.label === "Favorites") {
      return { ...item, count: favoriteCount };
    }

    if (item.label === "Trash") {
      return { ...item, count: 0 };
    }

    return item;
  });
}

function buildFilterTags(bookmarks: Bookmark[]): FilterTag[] {
  const tags = new Set<string>();

  for (const bookmark of bookmarks) {
    for (const tag of bookmark.tags) {
      tags.add(tag);
    }
  }

  return [...tags].map((label, index) => ({
    label,
    tone: getTagTone(label, index),
  }));
}

interface CreateBookmarkServiceOptions {
  bookmarkRepository: BookmarkRepository;
  collectionRepository: CollectionRepository;
}

type ServiceError = Error & {
  statusCode?: number;
};

const defaultCollectionName = "Read Later";

export function createBookmarkService({
  bookmarkRepository,
  collectionRepository,
}: CreateBookmarkServiceOptions): BookmarkService {
  function getCanonicalCollectionName(requestedName: string) {
    const normalizedName = requestedName.trim().toLowerCase();

    return collectionRepository
      .list()
      .find((collection) => collection.name.toLowerCase() === normalizedName)
      ?.name;
  }

  return {
    getLibrary({ query } = {}): BookmarkLibrary {
      const bookmarks = bookmarkRepository.list({ query });
      const collections = buildCollections(bookmarks, collectionRepository.list());

      return {
        bookmarks,
        collections,
        navigationItems: buildNavigation(bookmarks),
        filterTags: buildFilterTags(bookmarks),
      };
    },

    toggleFavorite(id: string): Bookmark {
      const bookmark = bookmarkRepository.findById(id);

      if (!bookmark) {
        const error: ServiceError = new Error(`Bookmark ${id} was not found.`);
        error.statusCode = 404;
        throw error;
      }

      const updatedBookmark = bookmarkRepository.setFavorite(id, !bookmark.isFavorite);

      if (!updatedBookmark) {
        const error: ServiceError = new Error(`Bookmark ${id} could not be updated.`);
        error.statusCode = 500;
        throw error;
      }

      return updatedBookmark;
    },

    async createBookmark(input: CreateBookmarkInput): Promise<Bookmark> {
      const now = new Date().toISOString();
      const id = randomUUID();
      const requestedCollectionName = input.collection?.trim() || defaultCollectionName;
      const collectionName =
        getCanonicalCollectionName(requestedCollectionName) ?? requestedCollectionName;

      collectionRepository.ensure(collectionName, now);

      const imageUrl =
        normalizeBookmarkImageUrl(input.imageUrl)
        ?? await resolveBookmarkImageUrl(input.url);

      const createdBookmark = bookmarkRepository.insert({
        id,
        title: input.title?.trim() || input.url,
        url: input.url,
        collection: collectionName,
        preview: input.preview || "default",
        imageUrl,
        isFavorite: Boolean(input.isFavorite),
        tags: input.tags?.length ? input.tags : [defaultCollectionName],
        createdAt: now,
        updatedAt: now,
      });

      if (!createdBookmark) {
        const error: ServiceError = new Error("Bookmark could not be created.");
        error.statusCode = 500;
        throw error;
      }

      return createdBookmark;
    },

    deleteBookmark(id: string): DeleteBookmarkResult {
      const bookmarkId = id.trim();

      if (!bookmarkId) {
        const error: ServiceError = new Error("Bookmark id is required.");
        error.statusCode = 400;
        throw error;
      }

      const deletedBookmark = bookmarkRepository.remove(bookmarkId);

      if (!deletedBookmark) {
        const error: ServiceError = new Error(`Bookmark ${bookmarkId} was not found.`);
        error.statusCode = 404;
        throw error;
      }

      return {
        deletedId: deletedBookmark.id,
        deletedTitle: deletedBookmark.title,
      };
    },

    createCollection(input: CreateCollectionInput): Collection {
      const name = input.name.trim();

      if (!name) {
        const error: ServiceError = new Error("Collection name is required.");
        error.statusCode = 400;
        throw error;
      }

      const existingCollectionName = getCanonicalCollectionName(name);

      if (existingCollectionName) {
        const error: ServiceError = new Error(`Collection "${existingCollectionName}" already exists.`);
        error.statusCode = 409;
        throw error;
      }

      const storedCollections = collectionRepository.list();
      const nextSortOrder = storedCollections.reduce(
        (highestSortOrder, collection) => Math.max(highestSortOrder, collection.sortOrder),
        -1,
      ) + 1;

      const createdCollection = collectionRepository.insert({
        color: input.color?.trim() || getCollectionColor(name, storedCollections.length),
        icon: input.icon?.trim() || getCollectionIcon(name),
        name,
        createdAt: new Date().toISOString(),
        sortOrder: nextSortOrder,
      });

      if (!createdCollection) {
        const error: ServiceError = new Error("Collection could not be created.");
        error.statusCode = 500;
        throw error;
      }

      const collectionIndex = collectionRepository
        .list()
        .findIndex((collection) => collection.name === createdCollection.name);

      return {
        name: createdCollection.name,
        count: 0,
        color: createdCollection.color ?? getCollectionColor(createdCollection.name, collectionIndex),
        icon: createdCollection.icon ?? getCollectionIcon(createdCollection.name),
      };
    },

    updateCollection(input: UpdateCollectionInput): Collection {
      const currentName = input.currentName.trim();
      const nextName = input.name.trim();

      if (!currentName) {
        const error: ServiceError = new Error("Collection name is required.");
        error.statusCode = 400;
        throw error;
      }

      if (currentName === defaultCollectionName) {
        const error: ServiceError = new Error(`Collection "${defaultCollectionName}" cannot be renamed.`);
        error.statusCode = 400;
        throw error;
      }

      if (!nextName) {
        const error: ServiceError = new Error("Collection name is required.");
        error.statusCode = 400;
        throw error;
      }

      const existingCollection = collectionRepository.findByName(currentName);

      if (!existingCollection) {
        const error: ServiceError = new Error(`Collection "${currentName}" was not found.`);
        error.statusCode = 404;
        throw error;
      }

      const existingCollectionName = getCanonicalCollectionName(nextName);

      if (existingCollectionName && existingCollectionName !== existingCollection.name) {
        const error: ServiceError = new Error(`Collection "${existingCollectionName}" already exists.`);
        error.statusCode = 409;
        throw error;
      }

      const storedCollections = collectionRepository.list();
      const existingCollectionIndex = storedCollections.findIndex(
        (collection) => collection.name === existingCollection.name,
      );
      const nextColor =
        input.color?.trim()
        || existingCollection.color
        || getCollectionColor(existingCollection.name, existingCollectionIndex);
      const nextIcon =
        input.icon?.trim()
        || existingCollection.icon
        || getCollectionIcon(existingCollection.name);

      const updatedCollection = collectionRepository.update(existingCollection.name, {
        color: nextColor,
        icon: nextIcon,
        name: nextName,
      });

      if (!updatedCollection) {
        const error: ServiceError = new Error("Collection could not be updated.");
        error.statusCode = 500;
        throw error;
      }

      if (existingCollection.name !== updatedCollection.name) {
        bookmarkRepository.reassignCollection(existingCollection.name, updatedCollection.name);
      }

      const collectionIndex = collectionRepository
        .list()
        .findIndex((collection) => collection.name === nextName);

      return {
        name: nextName,
        count: bookmarkRepository.countByCollection(nextName),
        color: updatedCollection.color ?? getCollectionColor(nextName, collectionIndex),
        icon: updatedCollection.icon ?? getCollectionIcon(nextName),
      };
    },

    reorderCollections(input: ReorderCollectionsInput): Collection[] {
      const requestedNames = input.names.map((name) => name.trim());
      const uniqueNames = new Set(requestedNames);
      const storedCollections = collectionRepository.list();
      const storedNames = new Set(storedCollections.map((collection) => collection.name));

      if (requestedNames.length !== storedCollections.length) {
        const error: ServiceError = new Error("Collection order must include every collection.");
        error.statusCode = 400;
        throw error;
      }

      if (uniqueNames.size !== requestedNames.length) {
        const error: ServiceError = new Error("Collection order cannot include duplicates.");
        error.statusCode = 400;
        throw error;
      }

      for (const name of requestedNames) {
        if (!storedNames.has(name)) {
          const error: ServiceError = new Error(`Collection "${name}" was not found.`);
          error.statusCode = 404;
          throw error;
        }
      }

      collectionRepository.reorder(requestedNames);

      return buildCollections(bookmarkRepository.list(), collectionRepository.list());
    },

    deleteCollection(name: string): DeleteCollectionResult {
      const collectionName = name.trim();

      if (!collectionName) {
        const error: ServiceError = new Error("Collection name is required.");
        error.statusCode = 400;
        throw error;
      }

      if (collectionName === defaultCollectionName) {
        const error: ServiceError = new Error(`Collection "${defaultCollectionName}" cannot be deleted.`);
        error.statusCode = 400;
        throw error;
      }

      const existingCollection = collectionRepository.findByName(collectionName);

      if (!existingCollection) {
        const error: ServiceError = new Error(`Collection "${collectionName}" was not found.`);
        error.statusCode = 404;
        throw error;
      }

      let reassignedCollection: Collection | null = null;
      const movedBookmarkCount = bookmarkRepository.countByCollection(existingCollection.name);

      if (movedBookmarkCount > 0) {
        collectionRepository.ensure(defaultCollectionName);
        bookmarkRepository.reassignCollection(existingCollection.name, defaultCollectionName);

        const storedCollections = collectionRepository.list();
        const collectionIndex = storedCollections.findIndex(
          (collection) => collection.name === defaultCollectionName,
        );

        reassignedCollection = {
          name: defaultCollectionName,
          count: bookmarkRepository.countByCollection(defaultCollectionName),
          color:
            storedCollections[collectionIndex]?.color
            ?? getCollectionColor(defaultCollectionName, collectionIndex),
          icon:
            storedCollections[collectionIndex]?.icon
            ?? getCollectionIcon(defaultCollectionName),
        };
      }

      collectionRepository.remove(existingCollection.name);

      return {
        deletedName: existingCollection.name,
        movedBookmarkCount,
        reassignedCollection,
      };
    },
  };
}
