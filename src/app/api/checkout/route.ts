import { placeOrder } from "@/lib/orders";

export async function POST(request: Request) {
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
      channel: "site",
    });
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Não foi possível registrar o pedido.";
    return Response.json({ error: message }, { status: 400 });
  }
}
