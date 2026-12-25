"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";

export function StoreHeader() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[color:var(--cream)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="leading-tight">
          <span className="block font-[family-name:var(--font-display)] text-2xl tracking-wide text-[var(--wine)]">
            Claudia Lírio
          </span>
          <span className="block text-[11px] uppercase tracking-[0.28em] text-[var(--muted)]">Calçados</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-[var(--ink)] sm:gap-6">
          <Link href="/loja" className="hover:text-[var(--wine)]">
            Loja
          </Link>
          <Link href="/sobre" className="hidden hover:text-[var(--wine)] sm:inline">
            A marca
          </Link>
          <Link href="/consultor" className="hover:text-[var(--wine)]">
            Consultora
          </Link>
          <Link
            href="/carrinho"
            className="rounded-full bg-[var(--wine)] px-4 py-2 text-[var(--cream)] hover:bg-[var(--wine-dark)]"
          >
            Sacola {count > 0 ? `(${count})` : ""}
          </Link>
        </nav>
      </div>
    </header>
  );
}
