import { NewConsultantOrderForm } from "@/components/NewConsultantOrderForm";
import { listProductsWithStock } from "@/lib/catalog";
import { sql } from "@/lib/db";

export default async function NewConsultantOrderPage() {
  const [products, customers] = await Promise.all([
    listProductsWithStock(),
    sql<{ id: number; name: string; phone: string; city: string | null }>(
      "select id, name, phone, city from customers order by name",
    ),
  ]);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">Nova encomenda</h1>
      <p className="mt-2 text-[var(--muted)]">Monte o pedido da cliente com modelo, numeração e forma de pagamento.</p>
      <NewConsultantOrderForm products={products} customers={customers} />
    </div>
  );
}
