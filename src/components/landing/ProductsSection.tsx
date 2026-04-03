import Image from "next/image";
import { ProductItem } from "@/components/landing/data";

type ProductsSectionProps = {
  products: ProductItem[];
};

export function ProductsSection({ products }: ProductsSectionProps) {
  const largeGridClass =
    products.length >= 4 ? "lg:grid-cols-4" : products.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";

  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-18 scroll-mt-[140px]" id="produtos">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-[var(--font-playfair)] text-3xl text-zinc-900 sm:text-4xl">Produtos em destaque</h2>
        <p className="text-sm text-zinc-600">Atendimento por encomenda, retirada ou entrega agendada.</p>
      </div>

      <div className={`mx-auto grid max-w-5xl gap-5 sm:grid-cols-2 ${largeGridClass}`}>
        {products.map((item) => (
          <article
            key={item.title || item.image}
            className="rounded-2xl border border-rose-100 bg-white/95 p-3 shadow-md shadow-rose-100/40 transition hover:-translate-y-1"
          >
            <Image
              src={item.image}
              alt={item.title || item.description}
              width={420}
              height={260}
              className="mb-4 h-44 w-full rounded-xl object-cover"
            />
            <h3 className="text-base font-black text-zinc-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
