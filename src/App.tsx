import { arrayMove } from "@dnd-kit/sortable";
import { useEffect, useMemo, useState } from "react";
import { createBookmarksApi } from "./api/bookmarksApi.js";
import { AddBookmarkDialog } from "./components/AddBookmarkDialog.js";
import { BookmarkGrid } from "./components/BookmarkGrid.js";
import { BookmarkToolbar, type SortMode } from "./components/BookmarkToolbar.js";
import { CreateCollectionDialog } from "./components/CreateCollectionDialog.js";
import { DeleteBookmarkDialog } from "./components/DeleteBookmarkDialog.js";
import { DeleteCollectionDialog } from "./components/DeleteCollectionDialog.js";
import { LlmSettingsPage } from "./components/LlmSettingsPage.js";
import { ResizableSidebar } from "./components/ResizableSidebar.js";
import { RightRail, type DateFilter, type SourceFilter } from "./components/RightRail.js";
import { Sidebar } from "./components/Sidebar.js";
import { TopBar } from "./components/TopBar.js";
import type {
  Bookmark,
  BookmarkLibrary,
  Collection,
  CreateBookmarkInput,
  CreateCollectionInput,
  UpdateCollectionInput,
  ViewMode,
} from "./bookmarks/types.js";
import type {
  LlmSettings,
  UpdateLlmSettingsInput,
} from "./llm/types.js";

const emptyLibrary: BookmarkLibrary = {
  bookmarks: [],
  collections: [],
  filterTags: [],
  navigationItems: [],
};

const themeStorageKey = "markly-theme";

type ThemeMode = "light" | "dark";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "light";
  }

  const storedTheme = window.localStorage.getItem(themeStorageKey);

  if (storedTheme === "light" || storedTheme === "dark") {
    return storedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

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

function reorderCollections(
  collections: Collection[],
  draggedName: string,
  targetName: string,
): Collection[] {
  if (draggedName === targetName) {
    return collections;
  }

  const draggedIndex = collections.findIndex((collection) => collection.name === draggedName);
  const targetIndex = collections.findIndex((collection) => collection.name === targetName);

  if (draggedIndex < 0 || targetIndex < 0) {
    return collections;
  }

  return arrayMove(collections, draggedIndex, targetIndex);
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
  const [themeMode, setThemeMode] = useState<ThemeMode>(getInitialTheme);
  const [activeSection, setActiveSection] = useState("All Bookmarks");
  const [dateFilter, setDateFilter] = useState<DateFilter>("any");
  const [defaultCollection, setDefaultCollection] = useState("Read Later");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isCreateCollectionDialogOpen, setIsCreateCollectionDialogOpen] = useState(false);
  const [bookmarkPendingDelete, setBookmarkPendingDelete] = useState<Bookmark | null>(null);
  const [collectionPendingDelete, setCollectionPendingDelete] = useState<Collection | null>(null);
  const [collectionPendingEdit, setCollectionPendingEdit] = useState<Collection | null>(null);
  const [query, setQuery] = useState("");
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [llmSettings, setLlmSettings] = useState<LlmSettings | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isLoading, setIsLoading] = useState(true);
  const [isSettingsLoading, setIsSettingsLoading] = useState(true);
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

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    document.documentElement.style.colorScheme = themeMode;
    window.localStorage.setItem(themeStorageKey, themeMode);
  }, [themeMode]);

  useEffect(() => {
    let isCurrent = true;

    async function loadLlmSettings() {
      try {
        setIsSettingsLoading(true);
        const nextSettings = await bookmarksApi.getLlmSettings();

        if (isCurrent) {
          setLlmSettings(nextSettings);
        }
      } catch (error) {
        if (isCurrent) {
          showToast(
            error instanceof Error ? error.message : "Could not load settings.",
          );
        }
      } finally {
        if (isCurrent) {
          setIsSettingsLoading(false);
        }
      }
    }

    loadLlmSettings();

    return () => {
      isCurrent = false;
    };
  }, [bookmarksApi]);

  const { bookmarks, collections, filterTags, navigationItems } = library;
  const isSettingsSection = activeSection === "Settings";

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

  const handleDeleteBookmark = async (bookmarkId: string) => {
    try {
      const deleteResult = await bookmarksApi.deleteBookmark(bookmarkId);
      await reloadLibrary();
      setBookmarkPendingDelete(null);
      showToast(`Deleted "${deleteResult.deletedTitle}".`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not delete bookmark.",
      );
    }
  };

  const handleCreateCollection = async (input: CreateCollectionInput) => {
    try {
      const createdCollection = await bookmarksApi.createCollection(input);
      setLibrary((currentLibrary) => {
        if (
          currentLibrary.collections.some(
            (collection) => collection.name === createdCollection.name,
          )
        ) {
          return currentLibrary;
        }

        return {
          ...currentLibrary,
          collections: [...currentLibrary.collections, createdCollection],
        };
      });
      setActiveSection(createdCollection.name);
      setSelectedCollections([]);
      setIsCreateCollectionDialogOpen(false);
      showToast("Collection created.");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not create collection.",
      );
    }
  };

  const handleEditCollection = async (input: UpdateCollectionInput) => {
    try {
      const updatedCollection = await bookmarksApi.updateCollection(input);

      setLibrary((currentLibrary) => ({
        ...currentLibrary,
        bookmarks: currentLibrary.bookmarks.map((bookmark) =>
          bookmark.collection === input.currentName
            ? { ...bookmark, collection: updatedCollection.name }
            : bookmark,
        ),
        collections: currentLibrary.collections.map((collection) =>
          collection.name === input.currentName ? updatedCollection : collection,
        ),
      }));
      setActiveSection((currentSection) =>
        currentSection === input.currentName ? updatedCollection.name : currentSection,
      );
      setSelectedCollections((currentCollections) =>
        currentCollections.map((collectionName) =>
          collectionName === input.currentName ? updatedCollection.name : collectionName,
        ),
      );
      setDefaultCollection((currentCollection) =>
        currentCollection === input.currentName ? updatedCollection.name : currentCollection,
      );
      setCollectionPendingEdit(null);
      showToast("Collection updated.");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not update collection.",
      );
    }
  };

  const handleReorderCollections = async (
    draggedName: string,
    targetName: string,
  ) => {
    const previousCollections = library.collections;
    const nextCollections = reorderCollections(
      previousCollections,
      draggedName,
      targetName,
    );

    if (nextCollections === previousCollections) {
      return;
    }

    setLibrary((currentLibrary) => ({
      ...currentLibrary,
      collections: nextCollections,
    }));

    try {
      const savedCollections = await bookmarksApi.reorderCollections({
        names: nextCollections.map((collection) => collection.name),
      });

      setLibrary((currentLibrary) => ({
        ...currentLibrary,
        collections: savedCollections,
      }));
    } catch (error) {
      setLibrary((currentLibrary) => ({
        ...currentLibrary,
        collections: previousCollections,
      }));
      showToast(
        error instanceof Error ? error.message : "Could not reorder collections.",
      );
    }
  };

  const handleDeleteCollection = async (collectionName: string) => {
    try {
      const deleteResult = await bookmarksApi.deleteCollection(collectionName);

      setLibrary((currentLibrary) => {
        const nextBookmarks = currentLibrary.bookmarks.map((bookmark) =>
          bookmark.collection === deleteResult.deletedName && deleteResult.reassignedCollection
            ? { ...bookmark, collection: deleteResult.reassignedCollection.name }
            : bookmark,
        );

        let nextCollections = currentLibrary.collections.filter(
          (collection) => collection.name !== deleteResult.deletedName,
        );

        if (deleteResult.reassignedCollection) {
          const reassignedIndex = nextCollections.findIndex(
            (collection) => collection.name === deleteResult.reassignedCollection?.name,
          );

          if (reassignedIndex >= 0) {
            nextCollections = nextCollections.map((collection) =>
              collection.name === deleteResult.reassignedCollection?.name
                ? deleteResult.reassignedCollection
                : collection,
            );
          } else {
            nextCollections = [...nextCollections, deleteResult.reassignedCollection];
          }
        }

        return {
          ...currentLibrary,
          bookmarks: nextBookmarks,
          collections: nextCollections,
        };
      });
      setActiveSection((currentSection) => {
        if (currentSection !== collectionName) {
          return currentSection;
        }

        return deleteResult.reassignedCollection?.name ?? "All Bookmarks";
      });
      setSelectedCollections((currentCollections) =>
        currentCollections.filter((selectedCollection) => selectedCollection !== collectionName),
      );
      setDefaultCollection((currentCollection) =>
        currentCollection === collectionName
          ? deleteResult.reassignedCollection?.name ?? "Read Later"
          : currentCollection,
      );
      setCollectionPendingDelete(null);
      showToast(
        deleteResult.movedBookmarkCount > 0
          ? `Collection deleted. ${deleteResult.movedBookmarkCount} bookmarks moved to Read Later.`
          : "Collection deleted.",
      );
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not delete collection.",
      );
    }
  };

  const handleUpdateLlmSettings = async (input: UpdateLlmSettingsInput) => {
    try {
      const nextSettings = await bookmarksApi.updateLlmSettings(input);
      setLlmSettings(nextSettings);
      showToast("Settings saved.");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not save settings.",
      );
    }
  };

  return (
    <div className="app-page">
      <ResizableSidebar>
        <Sidebar
          collections={collections}
          navigationItems={navigationItems}
          activeSection={activeSection}
          onAddCollection={() => setIsCreateCollectionDialogOpen(true)}
          onDeleteCollection={setCollectionPendingDelete}
          onEditCollection={setCollectionPendingEdit}
          onBrandMenu={() => showToast("Markly is running against your local SQLite library.")}
          onReorderCollections={handleReorderCollections}
          onSectionChange={handleSectionChange}
        />
      </ResizableSidebar>

      <div className={`workspace-card ${isSettingsSection ? "workspace-card--single-column" : ""}`}>
        <div className={`workspace-main ${isSettingsSection ? "workspace-main--full" : ""}`}>
          {!isSettingsSection ? (
            <TopBar
              query={query}
              themeMode={themeMode}
              onAddBookmark={() => {
                setDefaultCollection("Read Later");
                setIsAddDialogOpen(true);
              }}
              onImportBookmarks={handleImportBookmarks}
              onQueryChange={setQuery}
              onShareCollection={handleShareVisibleBookmarks}
              onThemeToggle={() =>
                setThemeMode((currentTheme) => (currentTheme === "light" ? "dark" : "light"))
              }
            />
          ) : null}

          <main className={`main-content ${isSettingsSection ? "main-content--full" : ""}`}>
            {!isSettingsSection ? (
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
            ) : null}

            <div className={isSettingsSection ? "settings-scroll-region" : "bookmarks-scroll-region"}>
              {isSettingsSection ? (
                <LlmSettingsPage
                  isLoading={isSettingsLoading}
                  settings={llmSettings}
                  onSubmit={handleUpdateLlmSettings}
                />
              ) : isLoading ? (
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
                  onDelete={setBookmarkPendingDelete}
                  onMoreActions={handleCardMoreActions}
                  viewMode={viewMode}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              )}
            </div>
          </main>
        </div>

        {!isSettingsSection ? (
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
        ) : null}
      </div>

      <AddBookmarkDialog
        collections={collections}
        defaultCollection={defaultCollection}
        isOpen={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onSubmit={handleCreateBookmark}
      />

      <CreateCollectionDialog
        isOpen={isCreateCollectionDialogOpen}
        onClose={() => setIsCreateCollectionDialogOpen(false)}
        onSubmit={handleCreateCollection}
      />

      <CreateCollectionDialog
        initialColor={collectionPendingEdit?.color}
        initialIcon={collectionPendingEdit?.icon}
        description="Update the collection name across your local library."
        initialName={collectionPendingEdit?.name}
        isOpen={Boolean(collectionPendingEdit)}
        submitLabel="Save Changes"
        title="Edit Collection"
        onClose={() => setCollectionPendingEdit(null)}
        onSubmit={(input) =>
          handleEditCollection({
            color: input.color,
            currentName: collectionPendingEdit?.name ?? "",
            icon: input.icon,
            name: input.name,
          })
        }
      />

      <DeleteCollectionDialog
        bookmarkCount={collectionPendingDelete?.count ?? 0}
        collectionName={collectionPendingDelete?.name ?? ""}
        isOpen={Boolean(collectionPendingDelete)}
        onClose={() => setCollectionPendingDelete(null)}
        onConfirm={handleDeleteCollection}
      />

      <DeleteBookmarkDialog
        bookmark={bookmarkPendingDelete}
        isOpen={Boolean(bookmarkPendingDelete)}
        onClose={() => setBookmarkPendingDelete(null)}
        onConfirm={handleDeleteBookmark}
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
