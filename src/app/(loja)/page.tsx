import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { ShoeArt } from "@/components/ShoeArt";
import { listProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await listProducts();
  const featured = products.filter((product) => product.featured).slice(0, 4);

  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 lg:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Coleção Lírio</p>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-5xl leading-tight text-[var(--wine)] sm:text-6xl">
            Calçados feitos para o passo de todo dia e da noite.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-[var(--muted)]">
            A loja da Claudia Lírio reúne scarpins, sandálias, mules e botas. A cliente compra pelo site, e a consultora
            monta a encomenda no painel com numeração, cliente e forma de pagamento.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/loja" className="rounded-full bg-[var(--wine)] px-6 py-3 text-[var(--cream)]">
              Ver a loja
            </Link>
            <Link href="/consultor" className="rounded-full border border-[var(--wine)] px-6 py-3 text-[var(--wine)]">
              Entrar como consultora
            </Link>
          </div>
        </div>
        <div className="rounded-[2rem] bg-[var(--blush)] p-8">
          <ShoeArt kind="scarpin" color="#6B2D3C" className="mx-auto h-56 w-full max-w-md" />
          <p className="mt-4 text-center font-[family-name:var(--font-display)] text-3xl text-[var(--wine)]">Scarpin Lírio</p>
          <p className="text-center text-sm text-[var(--muted)]">O modelo-assinatura da marca</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-4xl">Mais pedidos</h2>
          <Link href="/loja" className="text-sm text-[var(--wine)]">
            Ver catálogo
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
