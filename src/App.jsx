import { useMemo, useState } from "react";
import { BookmarkGrid } from "./components/BookmarkGrid.jsx";
import { BookmarkToolbar } from "./components/BookmarkToolbar.jsx";
import { RightRail } from "./components/RightRail.jsx";
import { Sidebar } from "./components/Sidebar.jsx";
import { TopBar } from "./components/TopBar.jsx";
import {
  bookmarks as initialBookmarks,
  collections,
  filterTags,
  navigationItems,
} from "./data/bookmarks.js";

function App() {
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const [activeSection, setActiveSection] = useState("All Bookmarks");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  const visibleBookmarks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const selectedCollection = collections.find(
      (collection) => collection.name === activeSection,
    );

    return bookmarks.filter((bookmark) => {
      const matchesSection =
        activeSection === "All Bookmarks" ||
        activeSection === "Recently Added" ||
        activeSection === "Recently Used" ||
        (activeSection === "Favorites" && bookmark.isFavorite) ||
        (activeSection === "Trash" && false) ||
        (selectedCollection && bookmark.collection === selectedCollection.name);

      const searchable = [
        bookmark.title,
        bookmark.url,
        bookmark.collection,
        ...bookmark.tags,
      ]
        .join(" ")
        .toLowerCase();

      return matchesSection && searchable.includes(normalizedQuery);
    });
  }, [activeSection, bookmarks, query]);

  const displayCount = useMemo(() => {
    if (query.trim()) {
      return visibleBookmarks.length;
    }

    const navigationCount = navigationItems.find(
      (item) => item.label === activeSection,
    )?.count;
    const collectionCount = collections.find(
      (collection) => collection.name === activeSection,
    )?.count;

    return navigationCount ?? collectionCount ?? visibleBookmarks.length;
  }, [activeSection, query, visibleBookmarks.length]);

  const handleFavoriteToggle = (bookmarkId) => {
    setBookmarks((currentBookmarks) =>
      currentBookmarks.map((bookmark) =>
        bookmark.id === bookmarkId
          ? { ...bookmark, isFavorite: !bookmark.isFavorite }
          : bookmark,
      ),
    );
  };

  return (
    <div className="app-page">
      <Sidebar
        collections={collections}
        navigationItems={navigationItems}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />

      <div className="workspace-card">
        <TopBar query={query} onQueryChange={setQuery} />

        <main className="main-content">
          <div className="content-title-row">
            <div>
              <h1>{activeSection}</h1>
              <p>{displayCount.toLocaleString()} bookmarks</p>
            </div>

            <BookmarkToolbar viewMode={viewMode} onViewModeChange={setViewMode} />
          </div>

          <BookmarkGrid
            bookmarks={visibleBookmarks}
            viewMode={viewMode}
            onFavoriteToggle={handleFavoriteToggle}
          />
        </main>

        <RightRail collections={collections} tags={filterTags} />
      </div>
    </div>
  );
}

export default App;
