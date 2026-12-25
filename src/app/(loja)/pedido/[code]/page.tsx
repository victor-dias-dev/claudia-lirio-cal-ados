import Link from "next/link";
import { notFound } from "next/navigation";
import { formatBRL, formatDateTime, paymentLabel, statusLabel } from "@/lib/format";
import { getOrderByCode } from "@/lib/orders";

export default async function OrderPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const result = await getOrderByCode(code);
  if (!result) notFound();
  const { order, items } = result;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.25em] text-[var(--gold)]">Pedido recebido</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl text-[var(--wine)]">{order.code}</h1>
      <p className="mt-3 text-[var(--muted)]">
        {order.customer_name}, registramos seu pedido em {formatDateTime(order.created_at)}. Status: {statusLabel(order.status)}.
      </p>
      <div className="mt-8 space-y-3 rounded-3xl border border-[var(--line)] bg-white p-6">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between gap-4 text-sm">
            <span>
              {item.quantity}x {item.product_name} · {item.color_name} · nº {item.size}
            </span>
            <span>{formatBRL(item.unit_price_cents * item.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between border-t border-[var(--line)] pt-3">
          <span>Total · {paymentLabel(order.payment_method)}</span>
          <strong>{formatBRL(order.total_cents)}</strong>
        </div>
      </div>
      <Link href="/loja" className="mt-6 inline-block text-[var(--wine)] underline">
        Continuar na loja
      </Link>
    </div>
  );
}
