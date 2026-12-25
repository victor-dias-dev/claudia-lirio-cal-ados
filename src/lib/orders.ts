import { randomBytes } from "node:crypto";
import { sql, withTransaction, type QueryFn } from "@/lib/db";
import { onlyDigits } from "@/lib/format";

export type CartItemInput = {
  productId: number;
  size: number;
  quantity: number;
};

export type CheckoutInput = {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  address?: string;
  notes?: string;
  paymentMethod: string;
  items: CartItemInput[];
  consultantId?: number | null;
  channel: "site" | "consultor";
};

export type OrderRow = {
  id: number;
  code: string;
  customer_id: number;
  consultant_id: number | null;
  channel: string;
  status: string;
  payment_method: string;
  notes: string | null;
  total_cents: number;
  commission_cents: number;
  created_at: string;
  customer_name: string;
  customer_phone: string;
  customer_city: string | null;
};

export type OrderItemRow = {
  id: number;
  product_id: number;
  size: number;
  quantity: number;
  unit_price_cents: number;
  product_name: string;
  product_slug: string;
  color_name: string;
};

function makeCode(): string {
  return `CL-${randomBytes(3).toString("hex").toUpperCase()}`;
}

async function upsertCustomer(
  query: QueryFn,
  input: Pick<CheckoutInput, "name" | "phone" | "email" | "city" | "address" | "notes">,
): Promise<number> {
  const phone = onlyDigits(input.phone);
  const existing = await query<{ id: number }>("select id from customers where phone = $1", [phone]);
  if (existing[0]) {
    await query(
      `update customers
       set name = $2,
           email = coalesce($3, email),
           city = coalesce($4, city),
           address = coalesce($5, address),
           notes = coalesce($6, notes)
       where id = $1`,
      [existing[0].id, input.name.trim(), input.email?.trim() || null, input.city?.trim() || null, input.address?.trim() || null, input.notes?.trim() || null],
    );
    return existing[0].id;
  }
  const created = await query<{ id: number }>(
    `insert into customers (name, phone, email, city, address, notes)
     values ($1, $2, $3, $4, $5, $6)
     returning id`,
    [input.name.trim(), phone, input.email?.trim() || null, input.city?.trim() || null, input.address?.trim() || null, input.notes?.trim() || null],
  );
  return created[0].id;
}

export async function placeOrder(input: CheckoutInput): Promise<{ code: string; totalCents: number }> {
  if (!input.name.trim() || onlyDigits(input.phone).length < 10) {
    throw new Error("Informe nome e telefone válidos.");
  }
  if (!input.items.length) {
    throw new Error("Inclua pelo menos um calçado no pedido.");
  }
  const allowedPay = new Set(["pix", "cartao", "dinheiro", "a_combinar"]);
  if (!allowedPay.has(input.paymentMethod)) {
    throw new Error("Forma de pagamento inválida.");
  }

  return withTransaction(async (query) => {
    let total = 0;
    const lines: { productId: number; size: number; quantity: number; unitPrice: number }[] = [];

    for (const item of input.items) {
      const quantity = Math.floor(item.quantity);
      if (quantity < 1 || quantity > 10) throw new Error("Quantidade inválida.");
      const products = await query<{ id: number; price_cents: number }>(
        "select id, price_cents from products where id = $1",
        [item.productId],
      );
      const product = products[0];
      if (!product) throw new Error("Produto não encontrado.");
      const stockRows = await query<{ quantity: number }>(
        "select quantity from product_stock where product_id = $1 and size = $2 for update",
        [item.productId, item.size],
      );
      const stock = stockRows[0];
      if (!stock || stock.quantity < quantity) {
        throw new Error("Estoque insuficiente para um dos tamanhos escolhidos.");
      }
      await query(
        "update product_stock set quantity = quantity - $3 where product_id = $1 and size = $2",
        [item.productId, item.size, quantity],
      );
      total += product.price_cents * quantity;
      lines.push({ productId: item.productId, size: item.size, quantity, unitPrice: product.price_cents });
    }

    const customerId = await upsertCustomer(query, input);
    let commission = 0;
    if (input.consultantId) {
      const consultants = await query<{ commission_bps: number }>(
        "select commission_bps from consultants where id = $1 and active = true",
        [input.consultantId],
      );
      const bps = consultants[0]?.commission_bps ?? 0;
      commission = Math.round((total * bps) / 10000);
    }

    let code = makeCode();
    for (let i = 0; i < 5; i += 1) {
      const clash = await query("select 1 from orders where code = $1", [code]);
      if (!clash[0]) break;
      code = makeCode();
    }

    const orders = await query<{ id: number }>(
      `insert into orders (code, customer_id, consultant_id, channel, status, payment_method, notes, total_cents, commission_cents)
       values ($1, $2, $3, $4, 'pendente', $5, $6, $7, $8)
       returning id`,
      [
        code,
        customerId,
        input.consultantId ?? null,
        input.channel,
        input.paymentMethod,
        input.notes?.trim() || null,
        total,
        commission,
      ],
    );
    const orderId = orders[0].id;
    for (const line of lines) {
      await query(
        `insert into order_items (order_id, product_id, size, quantity, unit_price_cents)
         values ($1, $2, $3, $4, $5)`,
        [orderId, line.productId, line.size, line.quantity, line.unitPrice],
      );
    }
    return { code, totalCents: total };
  });
}

export async function getOrderByCode(code: string) {
  const orders = await sql<OrderRow>(
    `select o.*, c.name as customer_name, c.phone as customer_phone, c.city as customer_city
     from orders o
     join customers c on c.id = o.customer_id
     where o.code = $1`,
    [code],
  );
  const order = orders[0];
  if (!order) return null;
  const items = await sql<OrderItemRow>(
    `select i.id, i.product_id, i.size, i.quantity, i.unit_price_cents,
            p.name as product_name, p.slug as product_slug, p.color_name
     from order_items i
     join products p on p.id = i.product_id
     where i.order_id = $1
     order by i.id`,
    [order.id],
  );
  return { order, items };
}

export async function listOrders(consultantOnly = false) {
  const where = consultantOnly ? "where o.channel = 'consultor'" : "";
  return sql<OrderRow>(
    `select o.*, c.name as customer_name, c.phone as customer_phone, c.city as customer_city
     from orders o
     join customers c on c.id = o.customer_id
     ${where}
     order by o.created_at desc`,
  );
}

export async function updateOrderStatus(id: number, status: string) {
  const allowed = new Set(["pendente", "confirmado", "em_separacao", "enviado", "entregue", "cancelado"]);
  if (!allowed.has(status)) throw new Error("Status inválido.");
  await withTransaction(async (query) => {
    const current = await query<{ status: string }>("select status from orders where id = $1 for update", [id]);
    if (!current[0]) throw new Error("Pedido não encontrado.");
    if (current[0].status === status) return;
    if (status === "cancelado" && current[0].status !== "cancelado") {
      const items = await query<{ product_id: number; size: number; quantity: number }>(
        "select product_id, size, quantity from order_items where order_id = $1",
        [id],
      );
      for (const item of items) {
        await query(
          "update product_stock set quantity = quantity + $3 where product_id = $1 and size = $2",
          [item.product_id, item.size, item.quantity],
        );
      }
    }
    if (current[0].status === "cancelado" && status !== "cancelado") {
      throw new Error("Pedido cancelado não pode voltar para outro status.");
    }
    await query("update orders set status = $2, updated_at = now() where id = $1", [id, status]);
  });
}
