import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const dbUrl =
  process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0
    ? process.env.DATABASE_URL
    : "postgresql://placeholder:placeholder@ep-placeholder.region.aws.neon.tech/dbname?sslmode=require";

const sql = neon(dbUrl);

export const db = drizzle({ client: sql, schema });

export function isDbConfigured(): boolean {
  const url = process.env.DATABASE_URL;
  return Boolean(url && url.trim().length > 0 && !url.includes("placeholder"));
}
