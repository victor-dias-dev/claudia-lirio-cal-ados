import Link from "next/link";
import { channelLabel, formatBRL, formatDateTime, paymentLabel, statusLabel } from "@/lib/format";
import { listOrders } from "@/lib/orders";

export default async function ConsultantOrdersPage() {
  const orders = await listOrders();
  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">Pedidos</h1>
        <Link href="/consultor/painel/pedidos/novo" className="rounded-full bg-[var(--wine)] px-5 py-2 text-[var(--cream)]">
          Nova encomenda
        </Link>
      </div>
      <div className="space-y-3 md:hidden">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/consultor/painel/pedidos/${order.id}`}
            className="block rounded-3xl border border-[var(--line)] bg-white p-4"
          >
            <p className="text-[var(--wine)]">{order.code}</p>
            <p>{order.customer_name}</p>
            <p className="text-sm text-[var(--muted)]">
              {channelLabel(order.channel)} · {paymentLabel(order.payment_method)} · {statusLabel(order.status)}
            </p>
            <p className="text-sm">
              {formatBRL(order.total_cents)} · {formatDateTime(order.created_at)}
            </p>
          </Link>
        ))}
      </div>
      <div className="hidden overflow-x-auto rounded-3xl border border-[var(--line)] bg-white md:block">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th>Cliente</th>
              <th>Canal</th>
              <th>Pagamento</th>
              <th>Status</th>
              <th>Total</th>
              <th>Quando</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-[var(--line)]">
                <td className="px-4 py-3">
                  <Link href={`/consultor/painel/pedidos/${order.id}`} className="text-[var(--wine)]">
                    {order.code}
                  </Link>
                </td>
                <td>{order.customer_name}</td>
                <td>{channelLabel(order.channel)}</td>
                <td>{paymentLabel(order.payment_method)}</td>
                <td>{statusLabel(order.status)}</td>
                <td>{formatBRL(order.total_cents)}</td>
                <td>{formatDateTime(order.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
