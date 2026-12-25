import { notFound } from "next/navigation";
import { ProductBuyBox } from "@/components/ProductBuyBox";
import { ShoeArt } from "@/components/ShoeArt";
import { getProductBySlug } from "@/lib/catalog";
import { formatBRL } from "@/lib/format";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-2">
      <div className="flex items-center justify-center rounded-[2rem] bg-[var(--blush)]/60 p-10">
        <ShoeArt kind={product.kind} color={product.color_hex} className="h-64 w-full" />
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--muted)]">{product.category}</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl text-[var(--wine)]">{product.name}</h1>
        <p className="mt-2 text-[var(--muted)]">Cor {product.color_name}</p>
        <p className="mt-4 text-3xl text-[var(--ink)]">{formatBRL(product.price_cents)}</p>
        <p className="mt-5 max-w-lg leading-7 text-[var(--muted)]">{product.description}</p>
        <ProductBuyBox product={product} />
      </div>
    </div>
  );
}
