import { listProductsWithStock } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";

export default async function StockPage() {
  const products = await listProductsWithStock();
  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">Estoque</h1>
      <p className="mt-2 text-[var(--muted)]">Quantidade disponível por modelo e numeração.</p>
      <div className="mt-6 space-y-4">
        {products.map((product) => (
          <div key={product.id} className="rounded-3xl border border-[var(--line)] bg-white p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-[family-name:var(--font-display)] text-2xl">{product.name}</h2>
              <p className="text-sm text-[var(--muted)]">
                {product.color_name} · {formatBRL(product.price_cents)}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.stock.map((row) => (
                <span
                  key={row.size}
                  className={`rounded-full px-3 py-1 text-sm ${row.quantity < 3 ? "bg-[var(--wine)] text-[var(--cream)]" : "bg-[var(--blush)]"}`}
                >
                  {row.size}: {row.quantity}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
