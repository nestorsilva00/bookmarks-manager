import electron from "electron";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const { app, BrowserWindow, ipcMain } = electron;
const __dirname = fileURLToPath(new URL(".", import.meta.url));
const isDev = !app.isPackaged;
const apiBaseUrl = process.env.MARKLY_API_BASE_URL || "http://127.0.0.1:3333";

let mainWindow;

async function requestJson(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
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

function registerIpcHandlers() {
  ipcMain.handle("bookmarks:get-library", () => requestJson("/api/library"));

  ipcMain.handle("bookmarks:toggle-favorite", (_event, id) =>
    requestJson(`/api/bookmarks/${encodeURIComponent(id)}/favorite`, {
      method: "POST",
    }),
  );

  ipcMain.handle("app:get-info", async () => ({
    ...(await requestJson("/api/health")),
    platform: process.platform,
  }));
}

async function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1120,
    minHeight: 760,
    title: "Markly",
    backgroundColor: "#f5f7fb",
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: join(__dirname, "preload.cjs"),
    },
  });

  if (isDev) {
    await mainWindow.loadURL("http://127.0.0.1:5173");
    mainWindow.webContents.openDevTools({ mode: "detach" });
    return;
  }

  await mainWindow.loadFile(join(__dirname, "../dist/index.html"));
}

app.whenReady().then(async () => {
  registerIpcHandlers();
  await createMainWindow();

  app.on("activate", async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createMainWindow();
    }
  });
}).catch((error) => {
  console.error("Failed to start Markly desktop app:", error);
  app.quit();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
