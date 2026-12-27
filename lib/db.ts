import postgres from "postgres";

const cache = globalThis as unknown as { twdSql?: ReturnType<typeof postgres> };

export function databaseUrl(): string {
  return process.env.DATABASE_URL?.trim() ?? "";
}

export function usingDatabase(): boolean {
  return databaseUrl() !== "";
}

export function db() {
  const url = databaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL is not set.");
  }
  cache.twdSql ??= postgres(url, {
    prepare: false,
    ssl: "require",
    max: 5,
  });
  return cache.twdSql;
}

export function readOnlyError(): Error {
  return new Error("This form cannot save right now. The database is not connected.");
}
