import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import { seedIfEmpty } from "./seed";

const databaseUrl =
  process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
const onVercel = (process.env.VERCEL?.trim() ?? "") !== "";

function poolConfig(): pg.PoolConfig {
  const local = /localhost|127\.0\.0\.1/.test(databaseUrl);
  return {
    connectionString: databaseUrl,
    max: 5,
    ssl: local ? undefined : { rejectUnauthorized: false },
  };
}

const cache = globalThis as unknown as {
  dbPool?: pg.Pool;
  dbLocal?: Promise<PGlite>;
  dbReady?: Promise<void>;
};

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  await ready();
  return query<T>(text, params);
}

export async function sqlOne<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await sql<T>(text, params);
  return rows[0] ?? null;
}

export async function sqlDuringInit<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  return query<T>(text, params);
}

export async function sqlOneDuringInit<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await sqlDuringInit<T>(text, params);
  return rows[0] ?? null;
}

async function query<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (databaseUrl !== "") {
    cache.dbPool ??= new pg.Pool(poolConfig());
    return (await cache.dbPool.query(text, params)).rows as T[];
  }
  return (await (await localDb()).query<T>(text, params)).rows;
}

async function ready(): Promise<void> {
  cache.dbReady ??= init().catch((error: unknown) => {
    cache.dbReady = undefined;
    throw error;
  });
  await cache.dbReady;
}

async function init(): Promise<void> {
  const building =
    process.env.npm_lifecycle_event === "build" ||
    process.env.NEXT_PHASE === "phase-production-build";

  if (databaseUrl === "") {
    if ((published || onVercel) && !building) {
      throw new Error(
        "DATABASE_URL is not set. Add a Postgres database and set DATABASE_URL.",
      );
    }
    await localDb();
  } else if (!building) {
    await applyPgMigrations();
  }

  await seedIfEmpty();
}

async function localDb(): Promise<PGlite> {
  cache.dbLocal ??= startLocal().catch((error: unknown) => {
    cache.dbLocal = undefined;
    throw error;
  });
  return cache.dbLocal;
}

async function startLocal(): Promise<PGlite> {
  const memory =
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.npm_lifecycle_event === "build";
  const db = new PGlite(memory ? undefined : ".pglite");
  try {
    await db.exec(
      "create table if not exists schema_migrations (name text primary key)",
    );
    const done = new Set(
      (await db.query<{ name: string }>("select name from schema_migrations")).rows.map(
        (r) => r.name,
      ),
    );
    const files = (await readdir("migrations").catch(() => []))
      .filter((f) => f.endsWith(".sql"))
      .sort();
    for (const file of files.filter((f) => !done.has(f))) {
      const migration = await readFile(`migrations/${file}`, "utf8");
      await db.transaction(async (tx) => {
        await tx.exec(migration);
        await tx.query("insert into schema_migrations (name) values ($1)", [file]);
      });
    }
    return db;
  } catch (error) {
    await db.close().catch(() => undefined);
    throw error;
  }
}

async function applyPgMigrations(): Promise<void> {
  cache.dbPool ??= new pg.Pool(poolConfig());
  const client = await cache.dbPool.connect();
  try {
    await client.query(
      "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
    );
    const done = new Set(
      (await client.query("select name from schema_migrations")).rows.map(
        (r: { name: string }) => r.name,
      ),
    );
    const files = (await readdir("migrations").catch(() => []))
      .filter((f) => f.endsWith(".sql"))
      .sort();
    for (const file of files.filter((f) => !done.has(f))) {
      await client.query("begin");
      try {
        await client.query(await readFile(`migrations/${file}`, "utf8"));
        await client.query("insert into schema_migrations (name) values ($1)", [file]);
        await client.query("commit");
      } catch (error) {
        await client.query("rollback");
        throw error;
      }
    }
  } finally {
    client.release();
  }
}
