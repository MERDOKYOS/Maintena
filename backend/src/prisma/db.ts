
import "dotenv/config";

import { createHash } from "node:crypto";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";

import type { Contract } from "./contract.d.js";
import contractJson from "./contract.json" with { type: "json" };

export const contract = contractFromJson<Contract>(contractJson);

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}

const parsedDatabaseUrl = new URL(DATABASE_URL);
const databaseIdentity = [
  parsedDatabaseUrl.protocol,
  parsedDatabaseUrl.username,
  parsedDatabaseUrl.hostname,
  parsedDatabaseUrl.port,
  parsedDatabaseUrl.pathname,
  parsedDatabaseUrl.searchParams.get("schema") || "public",
].join("|");

export const databaseFingerprint = createHash("sha256")
  .update(databaseIdentity)
  .digest("hex")
  .slice(0, 12);

export const db = postgres({
  contract,
  url: DATABASE_URL,
});

// Establish the PostgreSQL connection before the server handles requests.
await db.connect();

console.log(
  `PostgreSQL database connected successfully (fingerprint: ${databaseFingerprint}).`,
);
