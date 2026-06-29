const DEFAULT_API_BASE_URL = "http://127.0.0.1:3333";

function getApiBaseUrl() {
  return import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;
}

async function requestJson(path, options = {}) {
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

  return payload;
}

function createHttpBookmarksApi() {
  return {
    getLibrary() {
      return requestJson("/api/library");
    },

    toggleFavorite(id) {
      return requestJson(`/api/bookmarks/${encodeURIComponent(id)}/favorite`, {
        method: "POST",
      });
    },
  };
}

function createDesktopBookmarksApi(markly) {
  return {
    getLibrary() {
      return markly.bookmarks.getLibrary();
    },

    toggleFavorite(id) {
      return markly.bookmarks.toggleFavorite(id);
    },
  };
}

export function createBookmarksApi() {
  if (window.markly?.bookmarks) {
    return createDesktopBookmarksApi(window.markly);
  }

  return createHttpBookmarksApi();
}
