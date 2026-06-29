import type {
  Bookmark,
  BookmarkLibrary,
  BookmarksApi,
  CreateBookmarkInput,
  MarklyBridge,
} from "../bookmarks/types.js";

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

function createHttpBookmarksApi(): BookmarksApi {
  return {
    getLibrary() {
      return requestJson<BookmarkLibrary>("/api/library");
    },

    createBookmark(input) {
      return requestJson<Bookmark>("/api/bookmarks", {
        body: JSON.stringify(input),
        method: "POST",
      });
    },

    toggleFavorite(id) {
      return requestJson<Bookmark>(`/api/bookmarks/${encodeURIComponent(id)}/favorite`, {
        method: "POST",
      });
    },
  };
}

function createDesktopBookmarksApi(markly: MarklyBridge): BookmarksApi {
  return {
    getLibrary() {
      return markly.bookmarks.getLibrary();
    },

    createBookmark(input: CreateBookmarkInput) {
      return markly.bookmarks.createBookmark(input);
    },

    toggleFavorite(id) {
      return markly.bookmarks.toggleFavorite(id);
    },
  };
}

export function createBookmarksApi(): BookmarksApi {
  if (window.markly?.bookmarks) {
    return createDesktopBookmarksApi(window.markly);
  }

  return createHttpBookmarksApi();
}
