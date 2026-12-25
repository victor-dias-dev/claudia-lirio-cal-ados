import Link from "next/link";
import { sql } from "@/lib/db";
import { formatBRL, formatDateTime, statusLabel } from "@/lib/format";
import { listOrders } from "@/lib/orders";

export default async function ConsultantHomePage() {
  const [orders, stats] = await Promise.all([
    listOrders(),
    sql<{
      orders_count: string;
      pending_count: string;
      sales_cents: string;
      commission_cents: string;
      customers_count: string;
    }>(
      `select
         (select count(*) from orders) as orders_count,
         (select count(*) from orders where status = 'pendente') as pending_count,
         (select coalesce(sum(total_cents),0) from orders where status <> 'cancelado') as sales_cents,
         (select coalesce(sum(commission_cents),0) from orders where channel = 'consultor' and status <> 'cancelado') as commission_cents,
         (select count(*) from customers) as customers_count`,
    ),
  ]);
  const summary = stats[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">Visão da operação</h1>
          <p className="mt-2 text-[var(--muted)]">Acompanhe vendas, encomendas e clientes da Claudia Lírio.</p>
        </div>
        <Link href="/consultor/painel/pedidos/novo" className="rounded-full bg-[var(--wine)] px-5 py-3 text-[var(--cream)]">
          Nova encomenda
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Pedidos" value={summary.orders_count} />
        <Stat label="Pendentes" value={summary.pending_count} />
        <Stat label="Vendas" value={formatBRL(Number(summary.sales_cents))} />
        <Stat label="Comissão" value={formatBRL(Number(summary.commission_cents))} />
      </div>
      <section className="rounded-3xl border border-[var(--line)] bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-3xl">Últimos pedidos</h2>
          <Link href="/consultor/painel/pedidos" className="text-sm text-[var(--wine)]">
            Ver todos
          </Link>
        </div>
        <div className="space-y-3 md:hidden">
          {orders.slice(0, 8).map((order) => (
            <Link
              key={order.id}
              href={`/consultor/painel/pedidos/${order.id}`}
              className="block rounded-2xl border border-[var(--line)] p-4"
            >
              <p className="text-[var(--wine)]">{order.code}</p>
              <p>{order.customer_name}</p>
              <p className="text-sm text-[var(--muted)]">
                {statusLabel(order.status)} · {formatBRL(order.total_cents)}
              </p>
              <p className="text-sm text-[var(--muted)]">{formatDateTime(order.created_at)}</p>
            </Link>
          ))}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="text-[var(--muted)]">
                <th className="py-2 pr-4">Código</th>
                <th className="pr-4">Cliente</th>
                <th className="pr-4">Status</th>
                <th className="pr-4">Total</th>
                <th>Quando</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 8).map((order) => (
                <tr key={order.id} className="border-t border-[var(--line)]">
                  <td className="py-3 pr-4">
                    <Link href={`/consultor/painel/pedidos/${order.id}`} className="text-[var(--wine)]">
                      {order.code}
                    </Link>
                  </td>
                  <td className="pr-4">{order.customer_name}</td>
                  <td className="pr-4">{statusLabel(order.status)}</td>
                  <td className="pr-4">{formatBRL(order.total_cents)}</td>
                  <td>{formatDateTime(order.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-[var(--line)] bg-white p-5">
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-3xl">{value}</p>
    </div>
  );
}
