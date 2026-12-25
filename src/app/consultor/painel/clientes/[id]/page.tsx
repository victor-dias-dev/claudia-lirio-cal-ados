import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { formatBRL, formatDateTime, formatPhone, statusLabel } from "@/lib/format";
import type { OrderRow } from "@/lib/orders";

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customers = await sql<{
    id: number;
    name: string;
    phone: string;
    email: string | null;
    city: string | null;
    address: string | null;
    notes: string | null;
  }>("select id, name, phone, email, city, address, notes from customers where id = $1", [Number(id)]);
  const customer = customers[0];
  if (!customer) notFound();
  const orders = await sql<OrderRow>(
    `select o.*, c.name as customer_name, c.phone as customer_phone, c.city as customer_city
     from orders o
     join customers c on c.id = o.customer_id
     where o.customer_id = $1
     order by o.created_at desc`,
    [customer.id],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">{customer.name}</h1>
        <p className="mt-2">
          {formatPhone(customer.phone)} · {customer.email || "sem e-mail"} · {customer.city || "cidade não informada"}
        </p>
        <p className="text-sm text-[var(--muted)]">{customer.address || "Endereço não informado"}</p>
        {customer.notes && <p className="mt-2 text-sm">Obs.: {customer.notes}</p>}
      </div>
      <div className="rounded-3xl border border-[var(--line)] bg-white p-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Pedidos</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {orders.map((order) => (
            <li key={order.id} className="flex justify-between gap-4">
              <Link href={`/consultor/painel/pedidos/${order.id}`} className="text-[var(--wine)]">
                {order.code}
              </Link>
              <span>
                {statusLabel(order.status)} · {formatBRL(order.total_cents)} · {formatDateTime(order.created_at)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
