import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { CreateBookmarkInput, MarklyApplication } from "../bookmarks/types.js";
import { createApplication } from "../app/createApplication.js";

const jsonHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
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

      const favoriteMatch = requestUrl.pathname.match(
        /^\/api\/bookmarks\/([^/]+)\/favorite$/,
      );

      if (request.method === "POST" && favoriteMatch) {
        const id = decodeURIComponent(favoriteMatch[1]);
        sendJson(response, 200, app.bookmarks.toggleFavorite(id));
        return;
      }

      if (request.method === "POST" && requestUrl.pathname === "/api/bookmarks") {
        const payload = await readJsonBody<CreateBookmarkInput>(request);
        sendJson(response, 201, app.bookmarks.createBookmark(payload));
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
