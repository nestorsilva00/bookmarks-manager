import { createApplication } from "../app/createApplication.js";
import { startHttpServer } from "./httpServer.js";

const port = Number(process.env.PORT ?? 3333);
const host = process.env.HOST ?? "127.0.0.1";
const app = createApplication();

const server = await startHttpServer({ port, host, app });

console.log(`Markly local API listening at http://${host}:${port}`);
console.log(`SQLite database: ${app.dbPath}`);

function shutdown(): void {
  server.close(() => {
    app.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
