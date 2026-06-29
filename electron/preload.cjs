const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("markly", {
  platform: "desktop",
  app: {
    getInfo: () => ipcRenderer.invoke("app:get-info"),
  },
  bookmarks: {
    getLibrary: () => ipcRenderer.invoke("bookmarks:get-library"),
    toggleFavorite: (id) => ipcRenderer.invoke("bookmarks:toggle-favorite", id),
  },
});
