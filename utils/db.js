import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;

// Log once to see what's happening
console.log("DB INIT: DATABASE_URL =", connectionString ?? "undefined");

// Only create db if the env var is present
let dbInstance = null;

if (connectionString) {
  const sql = neon(connectionString);
  dbInstance = drizzle(sql);
} else {
  // Do NOT throw here; just warn so app does not crash
  console.warn("DB INIT: DATABASE_URL was undefined when utils/db.js ran");
}

export const db = dbInstance;
