import { createHmac, timingSafeEqual } from "node:crypto";

function secret(): string {
  const session = process.env.ADMIN_SESSION_SECRET?.trim() ?? "";
  if (session) return session;
  const password = process.env.ADMIN_PASSWORD?.trim() ?? "";
  if (password) return createHmac("sha256", password).update("twd-rsvp-cancel").digest("hex");
  return "twd-rsvp-cancel";
}

export function signCancelToken(nightId: string, personId: string): string {
  const payload = `${nightId}.${personId}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function readCancelToken(token: string): { nightId: string; personId: string } | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [nightId, personId, sig] = parts;
  if (!nightId || !personId || !sig) return null;
  const expected = createHmac("sha256", secret()).update(`${nightId}.${personId}`).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return { nightId, personId };
}
