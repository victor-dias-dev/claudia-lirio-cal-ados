"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function ConsultantLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/consultor/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: form.get("password") }),
    });
    const data = (await response.json()) as { error?: string };
    setLoading(false);
    if (!response.ok) {
      setError(data.error || "Não foi possível entrar.");
      return;
    }
    router.push("/consultor/painel");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <label className="block text-sm">
        Senha da equipe
        <input
          required
          type="password"
          name="password"
          className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
        />
      </label>
      {error && <p className="text-sm text-[var(--wine)]">{error}</p>}
      <button disabled={loading} className="w-full rounded-full bg-[var(--wine)] px-5 py-3 text-[var(--cream)]">
        {loading ? "Entrando..." : "Entrar no painel"}
      </button>
      <Link href="/" className="block text-center text-sm text-[var(--muted)]">
        Voltar para a loja
      </Link>
    </form>
  );
}
