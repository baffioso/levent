import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

import * as schema from "./schema";

function resolveDatabasePath() {
  const configured = process.env.DATABASE_URL ?? "data/app.db";

  if (configured === ":memory:") {
    return configured;
  }

  return path.isAbsolute(configured)
    ? configured
    : path.join(/* turbopackIgnore: true */ process.cwd(), configured);
}

const databasePath = resolveDatabasePath();

if (databasePath !== ":memory:") {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
}

const sqlite = new Database(databasePath, { timeout: 5000 });

try {
  sqlite.pragma("journal_mode = WAL");
} catch {
  // Ignore during concurrent build-time tracing or if the file is temporarily locked.
}

sqlite.pragma("foreign_keys = ON");

export const db = drizzle(sqlite, {
  schema,
  logger: process.env.NODE_ENV === "development",
});

export { databasePath };
