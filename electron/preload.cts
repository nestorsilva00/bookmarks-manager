import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("markly", {
  platform: "desktop",
  app: {
    getInfo: () => ipcRenderer.invoke("app:get-info"),
  },
  bookmarks: {
    createBookmark: (input: unknown) => ipcRenderer.invoke("bookmarks:create", input),
    createCollection: (input: unknown) => ipcRenderer.invoke("collections:create", input),
    updateCollection: (input: unknown) => ipcRenderer.invoke("collections:update", input),
    reorderCollections: (input: unknown) => ipcRenderer.invoke("collections:reorder", input),
    deleteCollection: (name: string) => ipcRenderer.invoke("collections:delete", name),
    getLibrary: () => ipcRenderer.invoke("bookmarks:get-library"),
    toggleFavorite: (id: string) => ipcRenderer.invoke("bookmarks:toggle-favorite", id),
  },
});
