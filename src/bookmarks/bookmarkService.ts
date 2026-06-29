import { randomUUID } from "node:crypto";
import {
  getCollectionColor,
  getTagTone,
  navigationItems,
} from "./bookmarkMetadata.js";
import type {
  Bookmark,
  BookmarkLibrary,
  BookmarkRepository,
  BookmarkService,
  Collection,
  CreateBookmarkInput,
  FilterTag,
  NavigationItem,
} from "./types.js";

function buildCollections(bookmarks: Bookmark[]): Collection[] {
  const collectionCounts = new Map<string, number>();

  for (const bookmark of bookmarks) {
    collectionCounts.set(
      bookmark.collection,
      (collectionCounts.get(bookmark.collection) ?? 0) + 1,
    );
  }

  return [...collectionCounts.entries()].map(([name, count], index) => ({
    name,
    count,
    color: getCollectionColor(name, index),
  }));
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
  repository: BookmarkRepository;
}

type ServiceError = Error & {
  statusCode?: number;
};

export function createBookmarkService({
  repository,
}: CreateBookmarkServiceOptions): BookmarkService {
  return {
    getLibrary({ query } = {}): BookmarkLibrary {
      const bookmarks = repository.list({ query });

      return {
        bookmarks,
        collections: buildCollections(bookmarks),
        navigationItems: buildNavigation(bookmarks),
        filterTags: buildFilterTags(bookmarks),
      };
    },

    toggleFavorite(id: string): Bookmark {
      const bookmark = repository.findById(id);

      if (!bookmark) {
        const error: ServiceError = new Error(`Bookmark ${id} was not found.`);
        error.statusCode = 404;
        throw error;
      }

      const updatedBookmark = repository.setFavorite(id, !bookmark.isFavorite);

      if (!updatedBookmark) {
        const error: ServiceError = new Error(`Bookmark ${id} could not be updated.`);
        error.statusCode = 500;
        throw error;
      }

      return updatedBookmark;
    },

    createBookmark(input: CreateBookmarkInput): Bookmark {
      const now = new Date().toISOString();
      const id = randomUUID();

      const createdBookmark = repository.insert({
        id,
        title: input.title?.trim() || input.url,
        url: input.url,
        collection: input.collection?.trim() || "Read Later",
        preview: input.preview || "default",
        isFavorite: Boolean(input.isFavorite),
        tags: input.tags?.length ? input.tags : ["Read Later"],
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
  };
}
