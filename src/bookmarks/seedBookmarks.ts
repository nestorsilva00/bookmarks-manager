import type { BookmarkRepository } from "./types.js";
import { bookmarks as sampleBookmarks } from "../data/bookmarks.js";

export function seedBookmarks(repository: BookmarkRepository): void {
  if (repository.count() > 0) {
    return;
  }

  const now = Date.now();

  for (const [index, bookmark] of sampleBookmarks.entries()) {
    const createdAt = new Date(now - index * 60 * 60 * 1000).toISOString();

    repository.insert({
      ...bookmark,
      createdAt,
      updatedAt: createdAt,
    });
  }
}
