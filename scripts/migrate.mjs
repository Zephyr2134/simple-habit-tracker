import { readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import { neon } from "@neondatabase/serverless";

nextEnv.loadEnvConfig(process.cwd());

const databaseUrl = process.env.DATABASE_URL_UNPOOLED;
if (!databaseUrl) {
  throw new Error("DATABASE_URL_UNPOOLED is required to run migrations.");
}

const migration = await readFile(
  new URL("../db/migrations/0001_questboard.sql", import.meta.url),
  "utf8",
);
const statements = migration.split(";").map((statement) => statement.trim()).filter(Boolean);
const sql = neon(databaseUrl);

for (const statement of statements) {
  await sql.query(statement);
}

console.log(`Applied ${statements.length} Questboard migration statements.`);
