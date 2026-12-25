import { requireConsultantApi } from "@/lib/auth";
import { placeOrder } from "@/lib/orders";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  const session = await requireConsultantApi();
  if (session instanceof Response) return session;
  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      city?: string;
      address?: string;
      notes?: string;
      paymentMethod?: string;
      items?: { productId: number; size: number; quantity: number }[];
    };
    const result = await placeOrder({
      name: String(body.name ?? ""),
      phone: String(body.phone ?? ""),
      email: body.email,
      city: body.city,
      address: body.address,
      notes: body.notes,
      paymentMethod: String(body.paymentMethod ?? "pix"),
      items: Array.isArray(body.items) ? body.items : [],
      consultantId: session.consultantId,
      channel: "consultor",
    });
    const rows = await sql<{ id: number }>("select id from orders where code = $1", [result.code]);
    return Response.json(
      { ...result, id: rows[0]?.id },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível registrar a encomenda.";
    return Response.json({ error: message }, { status: 400, headers: { "cache-control": "private, no-store" } });
  }
}
