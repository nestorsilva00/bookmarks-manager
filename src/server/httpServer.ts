import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type {
  DeleteCollectionResult,
  DeleteBookmarkResult,
  CreateBookmarkInput,
  CreateCollectionInput,
  MarklyApplication,
  ReorderCollectionsInput,
  UpdateCollectionInput,
} from "../bookmarks/types.js";
import { createApplication } from "../app/createApplication.js";
import type { UpdateLlmSettingsInput } from "../llm/types.js";

const jsonHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
};

function sendJson(response: ServerResponse, statusCode: number, payload: unknown): void {
  response.writeHead(statusCode, jsonHeaders);
  response.end(JSON.stringify(payload));
}

function sendNotFound(response: ServerResponse): void {
  sendJson(response, 404, { error: "Not found" });
}

function readJsonBody<T>(request: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk.toString();
    });

    request.on("end", () => {
      if (!body) {
        resolve({} as T);
        return;
      }

      try {
        resolve(JSON.parse(body) as T);
      } catch (error) {
        reject(error);
      }
    });

    request.on("error", reject);
  });
}

interface CreateHttpServerOptions {
  app?: MarklyApplication;
}

type HttpError = Error & {
  statusCode?: number;
};

export function createHttpServer({
  app = createApplication(),
}: CreateHttpServerOptions = {}): Server {
  return createServer(async (request, response) => {
    try {
      if (request.method === "OPTIONS") {
        response.writeHead(204, jsonHeaders);
        response.end();
        return;
      }

      const requestUrl = new URL(request.url ?? "/", "http://localhost");

      if (
        (request.method === "GET" || request.method === "HEAD") &&
        requestUrl.pathname === "/api/health"
      ) {
        if (request.method === "HEAD") {
          response.writeHead(200, jsonHeaders);
          response.end();
          return;
        }

        sendJson(response, 200, {
          ok: true,
          dbPath: app.dbPath,
        });
        return;
      }

      if (request.method === "GET" && requestUrl.pathname === "/api/library") {
        sendJson(response, 200, app.bookmarks.getLibrary());
        return;
      }

      if (request.method === "GET" && requestUrl.pathname === "/api/settings/llm") {
        sendJson(response, 200, app.llmSettings.getSettings());
        return;
      }

      if (request.method === "PUT" && requestUrl.pathname === "/api/settings/llm") {
        const payload = await readJsonBody<UpdateLlmSettingsInput>(request);
        sendJson(response, 200, app.llmSettings.updateSettings(payload));
        return;
      }

      const favoriteMatch = requestUrl.pathname.match(
        /^\/api\/bookmarks\/([^/]+)\/favorite$/,
      );
      const bookmarkMatch = requestUrl.pathname.match(/^\/api\/bookmarks\/([^/]+)$/);
      const collectionMatch = requestUrl.pathname.match(/^\/api\/collections\/([^/]+)$/);

      if (request.method === "POST" && favoriteMatch) {
        const id = decodeURIComponent(favoriteMatch[1]);
        sendJson(response, 200, app.bookmarks.toggleFavorite(id));
        return;
      }

      if (request.method === "DELETE" && bookmarkMatch) {
        const id = decodeURIComponent(bookmarkMatch[1]);
        sendJson(response, 200, app.bookmarks.deleteBookmark(id) satisfies DeleteBookmarkResult);
        return;
      }

      if (request.method === "POST" && requestUrl.pathname === "/api/bookmarks") {
        const payload = await readJsonBody<CreateBookmarkInput>(request);
        sendJson(response, 201, await app.bookmarks.createBookmark(payload));
        return;
      }

      if (request.method === "POST" && requestUrl.pathname === "/api/collections") {
        const payload = await readJsonBody<CreateCollectionInput>(request);
        sendJson(response, 201, app.bookmarks.createCollection(payload));
        return;
      }

      if (request.method === "POST" && requestUrl.pathname === "/api/collections/reorder") {
        const payload = await readJsonBody<ReorderCollectionsInput>(request);
        sendJson(response, 200, app.bookmarks.reorderCollections(payload));
        return;
      }

      if (request.method === "PATCH" && collectionMatch) {
        const currentName = decodeURIComponent(collectionMatch[1]);
        const payload = await readJsonBody<Omit<UpdateCollectionInput, "currentName">>(request);
        sendJson(response, 200, app.bookmarks.updateCollection({
          currentName,
          color: payload.color,
          icon: payload.icon,
          name: payload.name,
        }));
        return;
      }

      if (request.method === "DELETE" && collectionMatch) {
        const name = decodeURIComponent(collectionMatch[1]);
        sendJson(response, 200, app.bookmarks.deleteCollection(name) satisfies DeleteCollectionResult);
        return;
      }

      sendNotFound(response);
    } catch (error) {
      const httpError = error as HttpError;
      const statusCode = httpError.statusCode ?? 500;
      sendJson(response, statusCode, {
        error: httpError.message || "Internal server error",
      });
    }
  });
}

interface StartHttpServerOptions extends CreateHttpServerOptions {
  port?: number;
  host?: string;
}

export function startHttpServer({
  port = 3333,
  host = "127.0.0.1",
  app,
}: StartHttpServerOptions = {}): Promise<Server> {
  const server = createHttpServer({ app });

  return new Promise((resolve) => {
    server.listen(port, host, () => {
      resolve(server);
    });
  });
}
