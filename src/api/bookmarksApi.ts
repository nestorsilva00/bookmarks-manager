import type {
  DeleteCollectionResult,
  DeleteBookmarkResult,
  Bookmark,
  BookmarkLibrary,
  BookmarksApi,
  CreateBookmarkInput,
  CreateCollectionInput,
  Collection,
  MarklyClientApi,
  MarklyBridge,
  ReorderCollectionsInput,
  UpdateCollectionInput,
} from "../bookmarks/types.js";
import type {
  LlmSettings,
  UpdateLlmSettingsInput,
} from "../llm/types.js";

const DEFAULT_API_BASE_URL = "http://127.0.0.1:3333";

function getApiBaseUrl() {
  return import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;
}

async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }

  return payload as T;
}

function createHttpBookmarksApi(): MarklyClientApi {
  return {
    getLibrary() {
      return requestJson<BookmarkLibrary>("/api/library");
    },

    getLlmSettings() {
      return requestJson<LlmSettings>("/api/settings/llm");
    },

    updateLlmSettings(input: UpdateLlmSettingsInput) {
      return requestJson<LlmSettings>("/api/settings/llm", {
        body: JSON.stringify(input),
        method: "PUT",
      });
    },

    createBookmark(input) {
      return requestJson<Bookmark>("/api/bookmarks", {
        body: JSON.stringify(input),
        method: "POST",
      });
    },

    deleteBookmark(id: string) {
      return requestJson<DeleteBookmarkResult>(
        `/api/bookmarks/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );
    },

    createCollection(input) {
      return requestJson<Collection>("/api/collections", {
        body: JSON.stringify(input),
        method: "POST",
      });
    },

    updateCollection(input: UpdateCollectionInput) {
      return requestJson<Collection>(
        `/api/collections/${encodeURIComponent(input.currentName)}`,
        {
          body: JSON.stringify(input),
          method: "PATCH",
        },
      );
    },

    reorderCollections(input: ReorderCollectionsInput) {
      return requestJson<Collection[]>("/api/collections/reorder", {
        body: JSON.stringify(input),
        method: "POST",
      });
    },

    deleteCollection(name: string) {
      return requestJson<DeleteCollectionResult>(
        `/api/collections/${encodeURIComponent(name)}`,
        {
          method: "DELETE",
        },
      );
    },

    toggleFavorite(id) {
      return requestJson<Bookmark>(`/api/bookmarks/${encodeURIComponent(id)}/favorite`, {
        method: "POST",
      });
    },
  };
}

function createDesktopBookmarksApi(markly: MarklyBridge): MarklyClientApi {
  return {
    getLibrary() {
      return markly.bookmarks.getLibrary();
    },

    getLlmSettings() {
      return markly.llmSettings.getLlmSettings();
    },

    updateLlmSettings(input: UpdateLlmSettingsInput) {
      return markly.llmSettings.updateLlmSettings(input);
    },

    createBookmark(input: CreateBookmarkInput) {
      return markly.bookmarks.createBookmark(input);
    },

    deleteBookmark(id: string) {
      return markly.bookmarks.deleteBookmark(id);
    },

    createCollection(input: CreateCollectionInput) {
      return markly.bookmarks.createCollection(input);
    },

    updateCollection(input: UpdateCollectionInput) {
      return markly.bookmarks.updateCollection(input);
    },

    reorderCollections(input: ReorderCollectionsInput) {
      return markly.bookmarks.reorderCollections(input);
    },

    deleteCollection(name: string) {
      return markly.bookmarks.deleteCollection(name);
    },

    toggleFavorite(id) {
      return markly.bookmarks.toggleFavorite(id);
    },
  };
}

export function createBookmarksApi(): MarklyClientApi {
  if (window.markly?.bookmarks) {
    return createDesktopBookmarksApi(window.markly);
  }

  return createHttpBookmarksApi();
}
