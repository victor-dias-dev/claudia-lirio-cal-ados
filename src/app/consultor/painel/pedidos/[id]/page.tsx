import { notFound } from "next/navigation";
import { OrderStatusForm } from "@/components/OrderStatusForm";
import { sql } from "@/lib/db";
import { channelLabel, formatBRL, formatDateTime, formatPhone, paymentLabel, statusLabel } from "@/lib/format";
import type { OrderItemRow, OrderRow } from "@/lib/orders";

export default async function ConsultantOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const orders = await sql<OrderRow>(
    `select o.*, c.name as customer_name, c.phone as customer_phone, c.city as customer_city
     from orders o
     join customers c on c.id = o.customer_id
     where o.id = $1`,
    [Number(id)],
  );
  const order = orders[0];
  if (!order) notFound();
  const items = await sql<OrderItemRow>(
    `select i.id, i.product_id, i.size, i.quantity, i.unit_price_cents,
            p.name as product_name, p.slug as product_slug, p.color_name
     from order_items i
     join products p on p.id = i.product_id
     where i.order_id = $1`,
    [order.id],
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[var(--muted)]">{channelLabel(order.channel)}</p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">{order.code}</h1>
        <p className="mt-2">
          {order.customer_name} · {formatPhone(order.customer_phone)} · {order.customer_city || "cidade não informada"}
        </p>
        <p className="text-sm text-[var(--muted)]">
          {formatDateTime(order.created_at)} · {paymentLabel(order.payment_method)} · {statusLabel(order.status)}
        </p>
      </div>
      <div className="rounded-3xl border border-[var(--line)] bg-white p-6">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between border-b border-[var(--line)] py-3 text-sm last:border-0">
            <span>
              {item.quantity}x {item.product_name} · {item.color_name} · nº {item.size}
            </span>
            <span>{formatBRL(item.unit_price_cents * item.quantity)}</span>
          </div>
        ))}
        <div className="mt-4 flex justify-between">
          <span>Total</span>
          <strong>{formatBRL(order.total_cents)}</strong>
        </div>
        {order.commission_cents > 0 && (
          <p className="mt-2 text-sm text-[var(--muted)]">Comissão da consultora: {formatBRL(order.commission_cents)}</p>
        )}
        {order.notes && <p className="mt-3 text-sm">Obs.: {order.notes}</p>}
      </div>
      <OrderStatusForm orderId={order.id} status={order.status} />
    </div>
  );
}
