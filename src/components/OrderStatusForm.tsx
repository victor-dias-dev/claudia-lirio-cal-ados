"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUSES, statusLabel } from "@/lib/format";

export function OrderStatusForm({ orderId, status }: { orderId: number; status: string }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/consultor/orders/${orderId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: form.get("status") }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error || "Não foi possível atualizar.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-3 rounded-3xl border border-[var(--line)] bg-white p-6">
      <label className="text-sm">
        Atualizar status
        <select name="status" defaultValue={status} className="mt-1 block rounded-xl border border-[var(--line)] px-3 py-2">
          {ORDER_STATUSES.map((item) => (
            <option key={item} value={item}>
              {statusLabel(item)}
            </option>
          ))}
        </select>
      </label>
      <button className="rounded-full bg-[var(--wine)] px-5 py-2 text-[var(--cream)]">Salvar</button>
      {error && <p className="text-sm text-[var(--wine)]">{error}</p>}
    </form>
  );
}
