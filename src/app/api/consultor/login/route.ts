import { consultantPassword, createConsultantSession, passwordsMatch, setSessionCookie } from "@/lib/auth";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  const { password: expected, sample } = consultantPassword();
  if (expected === "") {
    return Response.json(
      { error: "A senha do painel ainda não foi configurada." },
      { status: 503, headers: { "cache-control": "private, no-store" } },
    );
  }
  const body = (await request.json()) as { password?: string };
  const password = String(body.password ?? "");
  if (!passwordsMatch(password, expected)) {
    return Response.json({ error: "Senha incorreta." }, { status: 401, headers: { "cache-control": "private, no-store" } });
  }
  const consultants = await sql<{ id: number }>("select id from consultants where active = true order by id limit 1");
  const consultant = consultants[0];
  if (!consultant) {
    return Response.json({ error: "Nenhuma consultora ativa." }, { status: 500 });
  }
  const token = await createConsultantSession(consultant.id);
  await setSessionCookie(token);
  return Response.json({ ok: true, sample }, { headers: { "cache-control": "private, no-store" } });
}
