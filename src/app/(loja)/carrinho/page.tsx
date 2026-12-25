"use client";

import Link from "next/link";
import { ShoeArt } from "@/components/ShoeArt";
import { useCart } from "@/components/CartProvider";
import { formatBRL } from "@/lib/format";

export default function CartPage() {
  const { items, updateQuantity, removeItem, totalCents } = useCart();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="font-[family-name:var(--font-display)] text-5xl text-[var(--wine)]">Sacola</h1>
      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-8">
          <p>Sua sacola está vazia.</p>
          <Link href="/loja" className="mt-4 inline-block text-[var(--wine)] underline">
            Escolher calçados
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {items.map((item) => (
            <div key={`${item.productId}-${item.size}`} className="flex flex-col gap-4 rounded-3xl border border-[var(--line)] bg-white p-4 sm:flex-row sm:items-center">
              <div className="flex h-24 w-32 items-center justify-center rounded-2xl bg-[var(--blush)]/50">
                <ShoeArt kind={item.kind} color={item.colorHex} className="h-16 w-24" />
              </div>
              <div className="flex-1">
                <p className="font-[family-name:var(--font-display)] text-2xl">{item.name}</p>
                <p className="text-sm text-[var(--muted)]">
                  {item.colorName} · nº {item.size}
                </p>
                <p className="mt-1">{formatBRL(item.priceCents)}</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={item.quantity}
                  onChange={(event) => updateQuantity(item.productId, item.size, Number(event.target.value))}
                  className="w-16 rounded-xl border border-[var(--line)] px-2 py-2"
                />
                <button type="button" onClick={() => removeItem(item.productId, item.size)} className="text-sm text-[var(--wine)]">
                  Remover
                </button>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between rounded-3xl bg-[var(--ink)] px-6 py-5 text-[var(--cream)]">
            <p>Total {formatBRL(totalCents)}</p>
            <Link href="/checkout" className="rounded-full bg-[var(--gold)] px-5 py-2 text-[var(--ink)]">
              Finalizar pedido
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
