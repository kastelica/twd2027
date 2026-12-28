import { createClient } from "@supabase/supabase-js";

type TwdClient = ReturnType<typeof createTwdClient>;

type CachedClient = {
  url: string;
  key: string;
  client: TwdClient;
};

function createTwdClient(url: string, key: string) {
  return createClient(url, key, {
    db: { schema: "twd" },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: init?.signal ?? AbortSignal.timeout(8000),
        }),
    },
  });
}

const cache = globalThis as unknown as { twdSupabase?: CachedClient };

function supabaseUrl(): string {
  return process.env.SUPABASE_URL?.trim() ?? "";
}

function supabaseServiceKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
}

export function usingSupabase(): boolean {
  return supabaseUrl() !== "" && supabaseServiceKey() !== "";
}

export function getSupabase(): TwdClient | null {
  const url = supabaseUrl();
  const key = supabaseServiceKey();
  if (!url || !key) return null;
  if (cache.twdSupabase?.url === url && cache.twdSupabase.key === key) {
    return cache.twdSupabase.client;
  }
  const client = createTwdClient(url, key);
  cache.twdSupabase = { url, key, client };
  return client;
}

export function requireSupabase(): TwdClient {
  const client = getSupabase();
  if (!client) {
    throw new Error("SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set.");
  }
  return client;
}

export function safeDbMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : "Database error";
  return raw
    .replace(/sb_(?:secret|publishable)_[A-Za-z0-9._-]+/gi, "[redacted]")
    .replace(/eyJ[A-Za-z0-9._-]+/g, "[redacted]")
    .replace(/postgres(?:ql)?:\/\/\S+/gi, "[redacted]")
    .replace(/password=\S+/gi, "password=[redacted]")
    .slice(0, 180);
}

export function logDbError(scope: string, error: unknown): void {
  console.error(`twd db ${scope}: ${safeDbMessage(error)}`);
}

export function friendlyWriteError(): Error {
  return new Error("This form cannot save right now. Please try again in a moment.");
}

export async function pingDatabase(): Promise<{ db: "ok" | "error"; message?: string }> {
  if (!usingSupabase()) {
    return { db: "error", message: "SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set." };
  }
  try {
    const { error } = await requireSupabase().from("cities").select("id").limit(1);
    if (error) throw new Error(error.message);
    return { db: "ok" };
  } catch (error) {
    logDbError("health", error);
    return { db: "error", message: safeDbMessage(error) };
  }
}
