import Link from "next/link";
import { sql } from "@/lib/db";
import { formatPhone } from "@/lib/format";

export default async function CustomersPage() {
  const customers = await sql<{
    id: number;
    name: string;
    phone: string;
    city: string | null;
    orders_count: string;
  }>(
    `select c.id, c.name, c.phone, c.city, count(o.id) as orders_count
     from customers c
     left join orders o on o.customer_id = c.id
     group by c.id
     order by c.name`,
  );

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">Clientes</h1>
      <div className="mt-6 space-y-3 md:hidden">
        {customers.map((customer) => (
          <Link
            key={customer.id}
            href={`/consultor/painel/clientes/${customer.id}`}
            className="block rounded-3xl border border-[var(--line)] bg-white p-4"
          >
            <p className="text-[var(--wine)]">{customer.name}</p>
            <p className="text-sm text-[var(--muted)]">
              {formatPhone(customer.phone)} · {customer.city || "cidade não informada"} · {customer.orders_count}{" "}
              {Number(customer.orders_count) === 1 ? "pedido" : "pedidos"}
            </p>
          </Link>
        ))}
      </div>
      <div className="mt-6 hidden overflow-x-auto rounded-3xl border border-[var(--line)] bg-white md:block">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th>Telefone</th>
              <th>Cidade</th>
              <th>Pedidos</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-t border-[var(--line)]">
                <td className="px-4 py-3">
                  <Link href={`/consultor/painel/clientes/${customer.id}`} className="text-[var(--wine)]">
                    {customer.name}
                  </Link>
                </td>
                <td>{formatPhone(customer.phone)}</td>
                <td>{customer.city || "—"}</td>
                <td>{customer.orders_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
