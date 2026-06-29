import { useEffect, useMemo, useState } from "react";
import { createBookmarksApi } from "./api/bookmarksApi.js";
import { BookmarkGrid } from "./components/BookmarkGrid.js";
import { BookmarkToolbar } from "./components/BookmarkToolbar.js";
import { RightRail } from "./components/RightRail.js";
import { Sidebar } from "./components/Sidebar.js";
import { TopBar } from "./components/TopBar.js";
import type { BookmarkLibrary, ViewMode } from "./bookmarks/types.js";

const emptyLibrary: BookmarkLibrary = {
  bookmarks: [],
  collections: [],
  filterTags: [],
  navigationItems: [],
};

function App() {
  const bookmarksApi = useMemo(() => createBookmarksApi(), []);
  const [library, setLibrary] = useState(emptyLibrary);
  const [activeSection, setActiveSection] = useState("All Bookmarks");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isCurrent = true;

    async function loadLibrary() {
      try {
        setIsLoading(true);
        setErrorMessage("");
        const nextLibrary = await bookmarksApi.getLibrary();

        if (isCurrent) {
          setLibrary(nextLibrary);
        }
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load bookmarks.",
          );
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false);
        }
      }
    }

    loadLibrary();

    return () => {
      isCurrent = false;
    };
  }, [bookmarksApi]);

  const { bookmarks, collections, filterTags, navigationItems } = library;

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
  }, [activeSection, bookmarks, collections, query]);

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
  }, [activeSection, collections, navigationItems, query, visibleBookmarks.length]);

  const handleFavoriteToggle = async (bookmarkId: string) => {
    const previousLibrary = library;

    setLibrary((currentLibrary) => ({
      ...currentLibrary,
      bookmarks: currentLibrary.bookmarks.map((bookmark) =>
        bookmark.id === bookmarkId
          ? { ...bookmark, isFavorite: !bookmark.isFavorite }
          : bookmark,
      ),
    }));

    try {
      await bookmarksApi.toggleFavorite(bookmarkId);
      setLibrary(await bookmarksApi.getLibrary());
    } catch (error) {
      setLibrary(previousLibrary);
      setErrorMessage(
        error instanceof Error ? error.message : "Could not update bookmark.",
      );
    }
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
              <p>
                {isLoading
                  ? "Loading bookmarks..."
                  : `${displayCount.toLocaleString()} bookmarks`}
              </p>
            </div>

            <BookmarkToolbar viewMode={viewMode} onViewModeChange={setViewMode} />
          </div>

          {isLoading ? (
            <section className="app-status">
              <h2>Loading local library</h2>
              <p>Opening your SQLite bookmark database.</p>
            </section>
          ) : errorMessage ? (
            <section className="app-status" role="alert">
              <h2>Could not connect to your local library</h2>
              <p>{errorMessage}</p>
            </section>
          ) : (
            <BookmarkGrid
              bookmarks={visibleBookmarks}
              viewMode={viewMode}
              onFavoriteToggle={handleFavoriteToggle}
            />
          )}
        </main>

        <RightRail collections={collections} tags={filterTags} />
      </div>
    </div>
  );
}

export default App;
