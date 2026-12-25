import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { listCategories, listProducts } from "@/lib/catalog";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const [products, categories] = await Promise.all([listProducts(categoria), listCategories()]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Catálogo</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl text-[var(--wine)]">Loja</h1>
      <p className="mt-3 max-w-2xl text-[var(--muted)]">
        Escolha o modelo, a numeração e finalize o pedido. Os itens e preços desta vitrine são dados de amostra da marca.
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link
          href="/loja"
          className={`rounded-full px-4 py-2 text-sm ${!categoria ? "bg-[var(--wine)] text-[var(--cream)]" : "border border-[var(--line)]"}`}
        >
          Todos
        </Link>
        {categories.map((category) => (
          <Link
            key={category}
            href={`/loja?categoria=${encodeURIComponent(category)}`}
            className={`rounded-full px-4 py-2 text-sm ${
              categoria === category ? "bg-[var(--wine)] text-[var(--cream)]" : "border border-[var(--line)]"
            }`}
          >
            {category}
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
