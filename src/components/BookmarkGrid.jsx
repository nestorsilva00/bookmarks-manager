import { BookmarkCard } from "./BookmarkCard.jsx";

export function BookmarkGrid({ bookmarks, viewMode, onFavoriteToggle }) {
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
        />
      ))}
    </section>
  );
}
