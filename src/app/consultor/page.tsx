import { redirect } from "next/navigation";
import { ConsultantLoginForm } from "@/components/ConsultantLoginForm";
import { consultantPassword, getConsultantSession } from "@/lib/auth";

export default async function ConsultantLoginPage() {
  const session = await getConsultantSession();
  if (session) redirect("/consultor/painel");
  const { sample } = consultantPassword();

  return (
    <div className="flex min-h-full items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-[2rem] border border-[var(--line)] bg-white p-8 shadow-sm">
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--gold)]">Área interna</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[var(--wine)]">Painel da consultora</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Entre para cadastrar clientes, montar encomendas e acompanhar o status dos pedidos.
        </p>
        {sample && (
          <p className="mt-4 rounded-2xl bg-[var(--blush)]/60 px-4 py-3 text-sm">
            Ambiente local: use a senha <strong>lirio-consultora</strong>.
          </p>
        )}
        <ConsultantLoginForm />
      </div>
    </div>
  );
}
