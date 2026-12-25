import { requireConsultantApi } from "@/lib/auth";
import { updateOrderStatus } from "@/lib/orders";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireConsultantApi();
  if (session instanceof Response) return session;
  try {
    const { id } = await params;
    const body = (await request.json()) as { status?: string };
    await updateOrderStatus(Number(id), String(body.status ?? ""));
    return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível atualizar o pedido.";
    return Response.json({ error: message }, { status: 400, headers: { "cache-control": "private, no-store" } });
  }
}
