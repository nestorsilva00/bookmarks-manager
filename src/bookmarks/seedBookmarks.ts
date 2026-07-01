import type { BookmarkRepository, CollectionRepository } from "./types.js";
import { bookmarks as sampleBookmarks } from "../data/bookmarks.js";

interface SeedBookmarksOptions {
  bookmarkRepository: BookmarkRepository;
  collectionRepository: CollectionRepository;
}

export function seedBookmarks({
  bookmarkRepository,
  collectionRepository,
}: SeedBookmarksOptions): void {
  if (bookmarkRepository.count() > 0) {
    return;
  }

  const now = Date.now();

  for (const [index, bookmark] of sampleBookmarks.entries()) {
    const createdAt = new Date(now - index * 60 * 60 * 1000).toISOString();
    collectionRepository.ensure(bookmark.collection, createdAt);

    bookmarkRepository.insert({
      ...bookmark,
      imageUrl: (bookmark as { imageUrl?: string | null }).imageUrl ?? null,
      createdAt,
      updatedAt: createdAt,
    });
  }
}
