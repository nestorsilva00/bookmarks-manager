import type { Bookmark, ViewMode } from "../bookmarks/types.js";
import { BookmarkCard } from "./BookmarkCard.js";

interface BookmarkGridProps {
  bookmarks: Bookmark[];
  onMoreActions: (bookmark: Bookmark) => void | Promise<void>;
  viewMode: ViewMode;
  onFavoriteToggle: (bookmarkId: string) => void | Promise<void>;
}

export function BookmarkGrid({
  bookmarks,
  onMoreActions,
  viewMode,
  onFavoriteToggle,
}: BookmarkGridProps) {
  if (bookmarks.length === 0) {
    return (
      <section className="empty-state">
        <h2>No bookmarks found</h2>
        <p>Try a different search or collection.</p>
      </section>
    );
  }

  return (
    <section
      className={`bookmark-grid ${viewMode === "list" ? "is-list" : ""}`}
      aria-label="Bookmarks"
    >
      {bookmarks.map((bookmark) => (
        <BookmarkCard
          bookmark={bookmark}
          key={bookmark.id}
          onFavoriteToggle={onFavoriteToggle}
          onMoreActions={onMoreActions}
        />
      ))}
    </section>
  );
}
