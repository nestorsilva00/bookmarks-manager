import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("markly", {
  platform: "desktop",
  app: {
    getInfo: () => ipcRenderer.invoke("app:get-info"),
  },
  bookmarks: {
    createBookmark: (input: unknown) => ipcRenderer.invoke("bookmarks:create", input),
    getLibrary: () => ipcRenderer.invoke("bookmarks:get-library"),
    toggleFavorite: (id: string) => ipcRenderer.invoke("bookmarks:toggle-favorite", id),
  },
});
