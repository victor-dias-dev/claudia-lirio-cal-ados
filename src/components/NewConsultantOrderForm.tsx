"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProductWithStock } from "@/lib/catalog";
import { formatBRL, formatPhone } from "@/lib/format";

type CustomerOption = { id: number; name: string; phone: string; city: string | null };

type Line = { productId: number; size: number; quantity: number };

export function NewConsultantOrderForm({
  products,
  customers,
}: {
  products: ProductWithStock[];
  customers: CustomerOption[];
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState<string>("novo");
  const [productId, setProductId] = useState(products[0]?.id ?? 0);
  const selected = products.find((product) => product.id === productId) ?? products[0];
  const [size, setSize] = useState(selected?.stock.find((row) => row.quantity > 0)?.size ?? 36);
  const [lines, setLines] = useState<Line[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const total = useMemo(
    () =>
      lines.reduce((sum, line) => {
        const product = products.find((item) => item.id === line.productId);
        return sum + (product?.price_cents ?? 0) * line.quantity;
      }, 0),
    [lines, products],
  );

  function addLine() {
    if (!selected) return;
    setLines((current) => {
      const index = current.findIndex((line) => line.productId === selected.id && line.size === size);
      if (index === -1) return [...current, { productId: selected.id, size, quantity: 1 }];
      return current.map((line, i) => (i === index ? { ...line, quantity: line.quantity + 1 } : line));
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const existing = customers.find((customer) => String(customer.id) === customerId);
    try {
      const response = await fetch("/api/consultor/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: existing?.name ?? form.get("name"),
          phone: existing?.phone ?? form.get("phone"),
          email: form.get("email"),
          city: existing?.city ?? form.get("city"),
          address: form.get("address"),
          notes: form.get("notes"),
          paymentMethod: form.get("paymentMethod"),
          items: lines,
        }),
      });
      const data = (await response.json()) as { id?: number; error?: string };
      if (!response.ok || !data.id) throw new Error(data.error || "Não foi possível criar a encomenda.");
      router.push(`/consultor/painel/pedidos/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar encomenda.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-4 rounded-3xl border border-[var(--line)] bg-white p-6">
        <label className="block text-sm">
          Cliente
          <select
            value={customerId}
            onChange={(event) => setCustomerId(event.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
          >
            <option value="novo">Nova cliente</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name} · {formatPhone(customer.phone)}
              </option>
            ))}
          </select>
        </label>
        {customerId === "novo" && (
          <>
            <label className="block text-sm">
              Nome
              <input required name="name" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
            </label>
            <label className="block text-sm">
              Telefone
              <input required name="phone" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
            </label>
            <label className="block text-sm">
              Cidade
              <input name="city" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
            </label>
          </>
        )}
        <label className="block text-sm">
          E-mail
          <input name="email" type="email" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
        <label className="block text-sm">
          Endereço
          <input name="address" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <label className="block text-sm">
            Modelo
            <select
              value={productId}
              onChange={(event) => {
                const nextId = Number(event.target.value);
                setProductId(nextId);
                const next = products.find((product) => product.id === nextId);
                setSize(next?.stock.find((row) => row.quantity > 0)?.size ?? 36);
              }}
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
            >
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} · {formatBRL(product.price_cents)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Nº
            <select
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
            >
              {selected?.stock.map((row) => (
                <option key={row.size} value={row.size} disabled={row.quantity < 1}>
                  {row.size} ({row.quantity})
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={addLine} className="mt-6 rounded-full border border-[var(--wine)] px-4 py-2 text-[var(--wine)]">
            Incluir
          </button>
        </div>
        <label className="block text-sm">
          Pagamento
          <select name="paymentMethod" className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2">
            <option value="pix">PIX</option>
            <option value="cartao">Cartão</option>
            <option value="dinheiro">Dinheiro</option>
            <option value="a_combinar">A combinar</option>
          </select>
        </label>
        <label className="block text-sm">
          Observações
          <textarea name="notes" rows={3} className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2" />
        </label>
      </div>
      <aside className="h-fit rounded-3xl bg-[var(--ink)] p-6 text-[var(--cream)]">
        <h2 className="font-[family-name:var(--font-display)] text-3xl">Itens da encomenda</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {lines.length === 0 && <li>Nenhum calçado incluído ainda.</li>}
          {lines.map((line) => {
            const product = products.find((item) => item.id === line.productId);
            return (
              <li key={`${line.productId}-${line.size}`} className="flex justify-between gap-3">
                <span>
                  {line.quantity}x {product?.name} · nº {line.size}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setLines((current) => current.filter((item) => !(item.productId === line.productId && item.size === line.size)))
                  }
                >
                  tirar
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-xl">{formatBRL(total)}</p>
        {error && <p className="mt-3 text-sm text-[var(--gold)]">{error}</p>}
        <button
          disabled={loading || lines.length === 0}
          className="mt-6 w-full rounded-full bg-[var(--gold)] px-5 py-3 text-[var(--ink)] disabled:opacity-50"
        >
          {loading ? "Salvando..." : "Registrar encomenda"}
        </button>
      </aside>
    </form>
  );
}
