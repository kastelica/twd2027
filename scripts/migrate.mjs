import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL?.trim() || process.env.POSTGRES_URL?.trim() || "";
const unpooled =
  process.env.DATABASE_URL_UNPOOLED?.trim() ||
  process.env.POSTGRES_URL_NON_POOLING?.trim() ||
  url;
const onVercel = (process.env.VERCEL?.trim() ?? "") !== "";
const files = (await readdir("migrations").catch(() => []))
  .filter((f) => f.endsWith(".sql"))
  .sort();

if (url === "") {
  if (onVercel) {
    console.error("migrate: DATABASE_URL or POSTGRES_URL is required on Vercel");
    process.exit(1);
  }
  console.log("migrate: nothing to do");
  process.exit(0);
}
if (files.length === 0) {
  console.log("migrate: nothing to do");
  process.exit(0);
}

const local = /localhost|127\.0\.0\.1/.test(unpooled);
const client = new pg.Client({
  connectionString: unpooled,
  ssl: local ? undefined : { rejectUnauthorized: false },
});
await client.connect();
try {
  await client.query("set lock_timeout = '60s'");
  await client.query("select pg_advisory_lock(7272741)");
  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set(
    (await client.query("select name from schema_migrations")).rows.map((r) => r.name),
  );
  for (const file of files.filter((f) => !done.has(f))) {
    await client.query("begin");
    try {
      await client.query(await readFile(`migrations/${file}`, "utf8"));
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log(`migrate: applied ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }
} finally {
  await client.end();
}
