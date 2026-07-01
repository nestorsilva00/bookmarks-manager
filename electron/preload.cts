import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("markly", {
  platform: "desktop",
  app: {
    getInfo: () => ipcRenderer.invoke("app:get-info"),
  },
  bookmarks: {
    createBookmark: (input: unknown) => ipcRenderer.invoke("bookmarks:create", input),
    deleteBookmark: (id: string) => ipcRenderer.invoke("bookmarks:delete", id),
    createCollection: (input: unknown) => ipcRenderer.invoke("collections:create", input),
    updateCollection: (input: unknown) => ipcRenderer.invoke("collections:update", input),
    reorderCollections: (input: unknown) => ipcRenderer.invoke("collections:reorder", input),
    deleteCollection: (name: string) => ipcRenderer.invoke("collections:delete", name),
    getLibrary: () => ipcRenderer.invoke("bookmarks:get-library"),
    toggleFavorite: (id: string) => ipcRenderer.invoke("bookmarks:toggle-favorite", id),
  },
  llmSettings: {
    getLlmSettings: () => ipcRenderer.invoke("llm-settings:get"),
    updateLlmSettings: (input: unknown) => ipcRenderer.invoke("llm-settings:update", input),
  },
});
