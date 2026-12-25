"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import type { ProductWithStock } from "@/lib/catalog";

export function ProductBuyBox({ product }: { product: ProductWithStock }) {
  const available = product.stock.filter((row) => row.quantity > 0);
  const [size, setSize] = useState<number | null>(available[0]?.size ?? null);
  const [message, setMessage] = useState("");
  const { addItem } = useCart();
  const router = useRouter();
  const selectedStock = useMemo(
    () => product.stock.find((row) => row.size === size)?.quantity ?? 0,
    [product.stock, size],
  );

  return (
    <div className="mt-8 space-y-4">
      <div>
        <p className="mb-2 text-sm">Numeração</p>
        <div className="flex flex-wrap gap-2">
          {product.stock.map((row) => (
            <button
              key={row.size}
              type="button"
              disabled={row.quantity < 1}
              onClick={() => setSize(row.size)}
              className={`h-11 w-11 rounded-full border text-sm ${
                size === row.size ? "border-[var(--wine)] bg-[var(--wine)] text-[var(--cream)]" : "border-[var(--line)]"
              } disabled:cursor-not-allowed disabled:opacity-40`}
            >
              {row.size}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {selectedStock > 0 ? `${selectedStock} pares neste número` : "Escolha um número disponível"}
        </p>
      </div>
      <button
        type="button"
        disabled={!size}
        onClick={() => {
          if (!size) return;
          addItem({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            size,
            quantity: 1,
            priceCents: product.price_cents,
            colorName: product.color_name,
            kind: product.kind,
            colorHex: product.color_hex,
          });
          setMessage("Adicionado à sacola.");
        }}
        className="rounded-full bg-[var(--wine)] px-6 py-3 text-[var(--cream)] disabled:opacity-50"
      >
        Adicionar à sacola
      </button>
      {message && (
        <p className="text-sm text-[var(--wine)]">
          {message}{" "}
          <button type="button" className="underline" onClick={() => router.push("/carrinho")}>
            Ver sacola
          </button>
        </p>
      )}
    </div>
  );
}
