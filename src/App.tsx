import { useEffect, useMemo, useState } from "react";
import { createBookmarksApi } from "./api/bookmarksApi.js";
import { AddBookmarkDialog } from "./components/AddBookmarkDialog.js";
import { BookmarkGrid } from "./components/BookmarkGrid.js";
import { BookmarkToolbar, type SortMode } from "./components/BookmarkToolbar.js";
import { RightRail, type DateFilter, type SourceFilter } from "./components/RightRail.js";
import { Sidebar } from "./components/Sidebar.js";
import { TopBar } from "./components/TopBar.js";
import type { Bookmark, BookmarkLibrary, CreateBookmarkInput, ViewMode } from "./bookmarks/types.js";

const emptyLibrary: BookmarkLibrary = {
  bookmarks: [],
  collections: [],
  filterTags: [],
  navigationItems: [],
};

function getBookmarkHref(url: string) {
  return url.startsWith("http") ? url : `https://${url}`;
}

function getSourceName(url: string) {
  try {
    return new URL(getBookmarkHref(url)).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0] || "unknown";
  }
}

function isWithinDateFilter(bookmark: Bookmark, dateFilter: DateFilter) {
  if (dateFilter === "any") {
    return true;
  }

  const createdAt = new Date(bookmark.createdAt);
  const now = new Date();
  const ageInDays = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);

  if (dateFilter === "today") {
    return createdAt.toDateString() === now.toDateString();
  }

  if (dateFilter === "week") {
    return ageInDays <= 7;
  }

  if (dateFilter === "month") {
    return ageInDays <= 30;
  }

  return ageInDays > 30;
}

function parseImportedBookmarks(text: string): CreateBookmarkInput[] {
  try {
    const parsed = JSON.parse(text) as unknown;
    const candidates = Array.isArray(parsed)
      ? parsed
      : typeof parsed === "object" && parsed && "bookmarks" in parsed
        ? (parsed as { bookmarks: unknown }).bookmarks
        : [];

    if (Array.isArray(candidates)) {
      return candidates
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
        .map((item) => ({
          collection: typeof item.collection === "string" ? item.collection : "Read Later",
          tags: Array.isArray(item.tags)
            ? item.tags.filter((tag): tag is string => typeof tag === "string")
            : ["Imported"],
          title: typeof item.title === "string" ? item.title : undefined,
          url: typeof item.url === "string" ? item.url : "",
        }))
        .filter((bookmark) => bookmark.url);
    }
  } catch {
    // Fall through to plain text / browser export parsing.
  }

  const matches = text.match(/https?:\/\/[^\s"'<>]+|www\.[^\s"'<>]+|[\w.-]+\.[a-z]{2,}[^\s"'<>]*/gi) ?? [];
  const uniqueUrls = [...new Set(matches.map((url) => url.trim()))];

  return uniqueUrls.slice(0, 100).map((url) => ({
    collection: "Read Later",
    tags: ["Imported"],
    title: getSourceName(url),
    url,
  }));
}

function App() {
  const bookmarksApi = useMemo(() => createBookmarksApi(), []);
  const [library, setLibrary] = useState(emptyLibrary);
  const [activeSection, setActiveSection] = useState("All Bookmarks");
  const [dateFilter, setDateFilter] = useState<DateFilter>("any");
  const [defaultCollection, setDefaultCollection] = useState("Read Later");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [toastMessage, setToastMessage] = useState("");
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

  const sourceOptions = useMemo(
    () => [...new Set(bookmarks.map((bookmark) => getSourceName(bookmark.url)))].sort(),
    [bookmarks],
  );

  const visibleBookmarks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const selectedCollection = collections.find(
      (collection) => collection.name === activeSection,
    );

    const filteredBookmarks = bookmarks.filter((bookmark) => {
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

      const matchesQuery = searchable.includes(normalizedQuery);
      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((tag) => bookmark.tags.includes(tag));
      const matchesCollections =
        selectedCollections.length === 0 ||
        selectedCollections.includes(bookmark.collection);
      const matchesSource =
        sourceFilter === "all" || getSourceName(bookmark.url) === sourceFilter;

      return (
        matchesSection &&
        matchesQuery &&
        matchesTags &&
        matchesCollections &&
        matchesSource &&
        isWithinDateFilter(bookmark, dateFilter)
      );
    });

    return [...filteredBookmarks].sort((first, second) => {
      if (sortMode === "oldest") {
        return first.createdAt.localeCompare(second.createdAt);
      }

      if (sortMode === "title") {
        return first.title.localeCompare(second.title);
      }

      if (sortMode === "collection") {
        return first.collection.localeCompare(second.collection) || first.title.localeCompare(second.title);
      }

      return second.createdAt.localeCompare(first.createdAt);
    });
  }, [
    activeSection,
    bookmarks,
    collections,
    dateFilter,
    query,
    selectedCollections,
    selectedTags,
    sortMode,
    sourceFilter,
  ]);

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

  const showToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(""), 2800);
  };

  const reloadLibrary = async () => {
    setLibrary(await bookmarksApi.getLibrary());
  };

  const handleClearFilters = () => {
    setActiveSection("All Bookmarks");
    setDateFilter("any");
    setQuery("");
    setSelectedCollections([]);
    setSelectedTags([]);
    setSourceFilter("all");
    setSortMode("newest");
    showToast("Filters cleared.");
  };

  const handleCollectionFilter = (collection: string) => {
    if (!collection) {
      setSelectedCollections([]);
      return;
    }

    setSelectedCollections([collection]);
    setActiveSection("All Bookmarks");
  };

  const handleCollectionToggle = (collection: string) => {
    if (!collection) {
      setSelectedCollections([]);
      return;
    }

    setActiveSection("All Bookmarks");
    setSelectedCollections((currentCollections) =>
      currentCollections.includes(collection)
        ? currentCollections.filter((item) => item !== collection)
        : [...currentCollections, collection],
    );
  };

  const handleTagFilter = (tag: string) => {
    if (!tag) {
      setSelectedTags([]);
      return;
    }

    setActiveSection("All Bookmarks");
    setSelectedTags([tag]);
  };

  const handleTagToggle = (tag: string) => {
    if (!tag) {
      setSelectedTags([]);
      return;
    }

    setActiveSection("All Bookmarks");
    setSelectedTags((currentTags) =>
      currentTags.includes(tag)
        ? currentTags.filter((item) => item !== tag)
        : [...currentTags, tag],
    );
  };

  const handleCreateBookmark = async (input: CreateBookmarkInput) => {
    try {
      await bookmarksApi.createBookmark(input);
      await reloadLibrary();
      setIsAddDialogOpen(false);
      showToast("Bookmark saved.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not save bookmark.");
    }
  };

  const handleImportBookmarks = async (file: File) => {
    try {
      const importedBookmarks = parseImportedBookmarks(await file.text());

      if (importedBookmarks.length === 0) {
        showToast("No bookmark URLs found in that file.");
        return;
      }

      await Promise.all(
        importedBookmarks.map((bookmark) => bookmarksApi.createBookmark(bookmark)),
      );
      await reloadLibrary();
      showToast(`Imported ${importedBookmarks.length} bookmarks.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not import bookmarks.");
    }
  };

  const handleShareVisibleBookmarks = async () => {
    if (visibleBookmarks.length === 0) {
      showToast("No visible bookmarks to copy.");
      return;
    }

    const summary = visibleBookmarks
      .map((bookmark) => `- ${bookmark.title}: ${getBookmarkHref(bookmark.url)}`)
      .join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      showToast(`Copied ${visibleBookmarks.length} bookmarks.`);
    } catch {
      showToast("Clipboard access is unavailable in this window.");
    }
  };

  const handleCardMoreActions = async (bookmark: Bookmark) => {
    try {
      await navigator.clipboard.writeText(getBookmarkHref(bookmark.url));
      showToast("Bookmark URL copied.");
    } catch {
      showToast("Clipboard access is unavailable in this window.");
    }
  };

  const handleSectionChange = (section: string) => {
    setActiveSection(section);

    if (section === "Recently Used") {
      showToast("Recently used tracking will start after open history is added.");
    }
  };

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
        onAccountSettings={() => showToast("Settings are not stored yet.")}
        onAddCollection={() => {
          setDefaultCollection("New Collection");
          setIsAddDialogOpen(true);
        }}
        onBrandMenu={() => showToast("Markly is running against your local SQLite library.")}
        onSectionChange={handleSectionChange}
        onTagsClick={() => {
          setActiveSection("All Bookmarks");
          showToast("Use tag chips in Filters to narrow the library.");
        }}
      />

      <div className="workspace-card">
        <TopBar
          query={query}
          onAddBookmark={() => {
            setDefaultCollection("Read Later");
            setIsAddDialogOpen(true);
          }}
          onImportBookmarks={handleImportBookmarks}
          onQueryChange={setQuery}
          onShareCollection={handleShareVisibleBookmarks}
        />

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

            <BookmarkToolbar
              collections={collections}
              selectedCollections={selectedCollections}
              selectedTags={selectedTags}
              sortMode={sortMode}
              tags={filterTags}
              viewMode={viewMode}
              onClearFilters={handleClearFilters}
              onCollectionSelect={handleCollectionFilter}
              onSortChange={setSortMode}
              onTagSelect={handleTagFilter}
              onViewModeChange={setViewMode}
            />
          </div>

          <div className="bookmarks-scroll-region">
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
                onMoreActions={handleCardMoreActions}
                viewMode={viewMode}
                onFavoriteToggle={handleFavoriteToggle}
              />
            )}
          </div>
        </main>

        <RightRail
          collections={collections}
          dateFilter={dateFilter}
          selectedCollections={selectedCollections}
          selectedTags={selectedTags}
          sourceFilter={sourceFilter}
          sourceOptions={sourceOptions}
          tags={filterTags}
          onClearFilters={handleClearFilters}
          onCollectionToggle={handleCollectionToggle}
          onDateFilterChange={setDateFilter}
          onSourceFilterChange={setSourceFilter}
          onTagToggle={handleTagToggle}
        />
      </div>

      <AddBookmarkDialog
        collections={collections}
        defaultCollection={defaultCollection}
        isOpen={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onSubmit={handleCreateBookmark}
      />

      {toastMessage ? (
        <div className="toast-message" role="status">
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
}

export default App;
