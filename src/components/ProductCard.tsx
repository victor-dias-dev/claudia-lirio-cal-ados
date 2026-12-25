import Link from "next/link";
import { ShoeArt } from "@/components/ShoeArt";
import { formatBRL } from "@/lib/format";
import type { Product } from "@/lib/catalog";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/produto/${product.slug}`}
      className="group overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-[0_10px_30px_rgba(42,33,28,0.04)] transition hover:-translate-y-0.5"
    >
      <div className="flex h-52 items-center justify-center bg-[var(--blush)]/50 px-6">
        <ShoeArt kind={product.kind} color={product.color_hex} className="h-36 w-full" />
      </div>
      <div className="space-y-1 p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{product.category}</p>
        <h3 className="font-[family-name:var(--font-display)] text-2xl text-[var(--ink)]">{product.name}</h3>
        <p className="text-sm text-[var(--muted)]">{product.color_name}</p>
        <p className="pt-2 text-lg text-[var(--wine)]">{formatBRL(product.price_cents)}</p>
      </div>
    </Link>
  );
}
