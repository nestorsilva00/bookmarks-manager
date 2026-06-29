import {
  getCollectionColor,
  getTagTone,
  navigationItems,
} from "./bookmarkMetadata.js";
import { randomUUID } from "node:crypto";

function buildCollections(bookmarks) {
  const collectionCounts = new Map();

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

function buildNavigation(bookmarks) {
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

function buildFilterTags(bookmarks) {
  const tags = new Set();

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

export function createBookmarkService({ repository }) {
  return {
    getLibrary({ query } = {}) {
      const bookmarks = repository.list({ query });

      return {
        bookmarks,
        collections: buildCollections(bookmarks),
        navigationItems: buildNavigation(bookmarks),
        filterTags: buildFilterTags(bookmarks),
      };
    },

    toggleFavorite(id) {
      const bookmark = repository.findById(id);

      if (!bookmark) {
        const error = new Error(`Bookmark ${id} was not found.`);
        error.statusCode = 404;
        throw error;
      }

      return repository.setFavorite(id, !bookmark.isFavorite);
    },

    createBookmark(input) {
      const now = new Date().toISOString();
      const id = randomUUID();

      return repository.insert({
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
    },
  };
}
