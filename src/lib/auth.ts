import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "@/lib/db";

const COOKIE = "cl_consultor";
const SESSION_DAYS = 14;

export type ConsultantSession = {
  consultantId: number;
  name: string;
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function consultantPassword(): { password: string; sample: boolean } {
  const fromEnv = process.env.ADMIN_PASSWORD?.trim() ?? "";
  if (fromEnv !== "") return { password: fromEnv, sample: false };
  const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
  if (published) return { password: "", sample: false };
  return { password: "lirio-consultora", sample: true };
}

export function passwordsMatch(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function createConsultantSession(consultantId: number): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql(
    "insert into consultant_sessions (token_hash, consultant_id, expires_at) values ($1, $2, $3)",
    [hashToken(token), consultantId, expires.toISOString()],
  );
  return token;
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    await sql("delete from consultant_sessions where token_hash = $1", [hashToken(token)]);
  }
  store.delete(COOKIE);
}

export async function getConsultantSession(): Promise<ConsultantSession | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const rows = await sql<{ consultant_id: number; name: string }>(
    `select s.consultant_id, c.name
     from consultant_sessions s
     join consultants c on c.id = s.consultant_id
     where s.token_hash = $1 and s.expires_at > now() and c.active = true`,
    [hashToken(token)],
  );
  const row = rows[0];
  if (!row) return null;
  return { consultantId: row.consultant_id, name: row.name };
}

export async function requireConsultantApi(): Promise<ConsultantSession | Response> {
  const session = await getConsultantSession();
  if (!session) {
    return Response.json({ error: "Não autorizado" }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }
  return session;
}
