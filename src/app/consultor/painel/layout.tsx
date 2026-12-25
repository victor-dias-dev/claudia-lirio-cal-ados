import Link from "next/link";
import { redirect } from "next/navigation";
import { ConsultantLogoutButton } from "@/components/ConsultantLogoutButton";
import { getConsultantSession } from "@/lib/auth";

export default async function ConsultantPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getConsultantSession();
  if (!session) redirect("/consultor");

  return (
    <div className="min-h-full bg-[#f3ebe3]">
      <header className="border-b border-[var(--line)] bg-[var(--ink)] text-[var(--cream)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="font-[family-name:var(--font-display)] text-2xl">Painel Claudia Lírio</p>
            <p className="text-xs text-[var(--blush)]">{session.name}</p>
          </div>
          <nav className="flex flex-wrap items-center gap-3 text-sm">
            <Link href="/consultor/painel">Início</Link>
            <Link href="/consultor/painel/pedidos/novo">Nova encomenda</Link>
            <Link href="/consultor/painel/pedidos">Pedidos</Link>
            <Link href="/consultor/painel/clientes">Clientes</Link>
            <Link href="/consultor/painel/estoque">Estoque</Link>
            <Link href="/">Loja</Link>
            <ConsultantLogoutButton />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
