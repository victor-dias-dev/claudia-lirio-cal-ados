export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">A marca</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-5xl text-[var(--wine)]">Claudia Lírio Calçados</h1>
      <div className="mt-6 space-y-4 text-lg leading-8 text-[var(--muted)]">
        <p>
          A Claudia Lírio nasceu para vestir o pé com modelos femininos de uso real: trabalho, festa, viagem e o fim de
          semana. A loja mostra a coleção, e o painel da consultora organiza clientes, estoque e encomendas.
        </p>
        <p>
          Cada pedido entra no CRM com numeração, forma de pagamento e status, para a equipe acompanhar da confirmação até
          a entrega.
        </p>
      </div>
    </div>
  );
}
