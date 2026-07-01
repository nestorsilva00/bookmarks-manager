import electron from "electron";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

type RequestOptions = RequestInit & {
  headers?: HeadersInit;
};

const { app, BrowserWindow, ipcMain } = electron;
const __dirname = fileURLToPath(new URL(".", import.meta.url));
const isDev = !app.isPackaged;
const apiBaseUrl = process.env.MARKLY_API_BASE_URL || "http://127.0.0.1:3333";

let mainWindow: electron.BrowserWindow | null = null;

async function requestJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const payload = await response.json() as { error?: string };

  if (!response.ok) {
    throw new Error(payload.error || "Request failed");
  }

  return payload as T;
}

function registerIpcHandlers(): void {
  ipcMain.handle("bookmarks:get-library", () => requestJson("/api/library"));

  ipcMain.handle("bookmarks:create", (_event, input: unknown) =>
    requestJson("/api/bookmarks", {
      body: JSON.stringify(input),
      method: "POST",
    }),
  );

  ipcMain.handle("bookmarks:delete", (_event, id: string) =>
    requestJson(`/api/bookmarks/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  );

  ipcMain.handle("collections:create", (_event, input: unknown) =>
    requestJson("/api/collections", {
      body: JSON.stringify(input),
      method: "POST",
    }),
  );

  ipcMain.handle("collections:update", (_event, input: { currentName: string; name: string }) =>
    requestJson(`/api/collections/${encodeURIComponent(input.currentName)}`, {
      body: JSON.stringify(input),
      method: "PATCH",
    }),
  );

  ipcMain.handle("collections:reorder", (_event, input: unknown) =>
    requestJson("/api/collections/reorder", {
      body: JSON.stringify(input),
      method: "POST",
    }),
  );

  ipcMain.handle("collections:delete", (_event, name: string) =>
    requestJson(`/api/collections/${encodeURIComponent(name)}`, {
      method: "DELETE",
    }),
  );

  ipcMain.handle("bookmarks:toggle-favorite", (_event, id: string) =>
    requestJson(`/api/bookmarks/${encodeURIComponent(id)}/favorite`, {
      method: "POST",
    }),
  );

  ipcMain.handle("llm-settings:get", () => requestJson("/api/settings/llm"));

  ipcMain.handle("llm-settings:update", (_event, input: unknown) =>
    requestJson("/api/settings/llm", {
      body: JSON.stringify(input),
      method: "PUT",
    }),
  );

  ipcMain.handle("app:get-info", async () => ({
    ...(await requestJson<{ ok: boolean; dbPath: string }>("/api/health")),
    platform: process.platform,
  }));
}

async function createMainWindow(): Promise<void> {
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

  await mainWindow.loadFile(join(app.getAppPath(), "dist/index.html"));
}

app.whenReady().then(async () => {
  registerIpcHandlers();
  await createMainWindow();

  app.on("activate", async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createMainWindow();
    }
  });
}).catch((error: unknown) => {
  console.error("Failed to start Markly desktop app:", error);
  app.quit();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
