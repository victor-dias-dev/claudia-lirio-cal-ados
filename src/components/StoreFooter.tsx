import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--ink)] text-[var(--cream)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-[family-name:var(--font-display)] text-2xl">Claudia Lírio Calçados</p>
          <p className="mt-2 max-w-md text-sm text-[var(--blush)]">
            Calçados femininos com atendimento de consultoras. Catálogo e pedidos de demonstração para a operação da marca.
          </p>
        </div>
        <div className="flex gap-4 text-sm">
          <Link href="/loja">Loja</Link>
          <Link href="/consultor">Painel da consultora</Link>
        </div>
      </div>
    </footer>
  );
}
