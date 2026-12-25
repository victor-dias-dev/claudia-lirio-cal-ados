"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartProvider";
import { formatBRL } from "@/lib/format";

export default function CheckoutPage() {
  const { items, totalCents, clear } = useCart();
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          email: form.get("email"),
          city: form.get("city"),
          address: form.get("address"),
          notes: form.get("notes"),
          paymentMethod: form.get("paymentMethod"),
          items: items.map((item) => ({
            productId: item.productId,
            size: item.size,
            quantity: item.quantity,
          })),
        }),
      });
      const data = (await response.json()) as { code?: string; error?: string };
      if (!response.ok || !data.code) {
        throw new Error(data.error || "Não foi possível registrar o pedido.");
      }
      clear();
      router.push(`/pedido/${data.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar o pedido.");
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">Checkout</h1>
        <p className="mt-4">Sua sacola está vazia.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-[1.2fr_0.8fr]">
      <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-[var(--line)] bg-white p-6">
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">Finalizar pedido</h1>
        <p className="text-sm text-[var(--muted)]">
          O pedido fica registrado para a equipe. O pagamento é combinado depois, sem cobrança automática neste ambiente.
        </p>
        <label className="block text-sm">
          Nome
          <input required name="name" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
        <label className="block text-sm">
          Telefone
          <input required name="phone" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
        <label className="block text-sm">
          E-mail
          <input name="email" type="email" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
        <label className="block text-sm">
          Cidade
          <input name="city" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
        <label className="block text-sm">
          Endereço
          <input name="address" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
        <label className="block text-sm">
          Pagamento
          <select name="paymentMethod" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2">
            <option value="pix">PIX</option>
            <option value="cartao">Cartão</option>
            <option value="a_combinar">A combinar</option>
          </select>
        </label>
        <label className="block text-sm">
          Observações
          <textarea name="notes" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" rows={3} />
        </label>
        {error && <p className="text-sm text-[var(--wine)]">{error}</p>}
        <button disabled={loading} className="rounded-full bg-[var(--wine)] px-6 py-3 text-[var(--cream)]">
          {loading ? "Enviando..." : "Confirmar pedido"}
        </button>
      </form>
      <aside className="h-fit rounded-3xl bg-[var(--ink)] p-6 text-[var(--cream)]">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Resumo</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((item) => (
            <li key={`${item.productId}-${item.size}`}>
              {item.quantity}x {item.name} · nº {item.size}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xl">{formatBRL(totalCents)}</p>
      </aside>
    </div>
  );
}
