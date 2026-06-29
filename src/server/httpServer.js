import { createServer } from "node:http";
import { createApplication } from "../app/createApplication.js";

const jsonHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, jsonHeaders);
  response.end(JSON.stringify(payload));
}

function sendNotFound(response) {
  sendJson(response, 404, { error: "Not found" });
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;
    });

    request.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });

    request.on("error", reject);
  });
}

export function createHttpServer({ app = createApplication() } = {}) {
  return createServer(async (request, response) => {
    try {
      if (request.method === "OPTIONS") {
        response.writeHead(204, jsonHeaders);
        response.end();
        return;
      }

      const requestUrl = new URL(request.url, "http://localhost");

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
        const payload = await readJsonBody(request);
        sendJson(response, 201, app.bookmarks.createBookmark(payload));
        return;
      }

      sendNotFound(response);
    } catch (error) {
      const statusCode = error.statusCode ?? 500;
      sendJson(response, statusCode, {
        error: error.message || "Internal server error",
      });
    }
  });
}

export function startHttpServer({ port = 3333, host = "127.0.0.1", app } = {}) {
  const server = createHttpServer({ app });

  return new Promise((resolve) => {
    server.listen(port, host, () => {
      resolve(server);
    });
  });
}
