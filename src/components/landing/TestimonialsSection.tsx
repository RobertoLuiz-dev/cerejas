import { TestimonialItem } from "@/components/landing/data";

type TestimonialsSectionProps = {
  testimonials: TestimonialItem[];
};

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-18 scroll-mt-[140px]" id="depoimentos">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-[var(--font-playfair)] text-3xl text-zinc-900 sm:text-4xl">Quem já encomendou</h2>
        <p className="text-sm text-zinc-600">Relatos de clientes sobre sabor, apresentação e pontualidade.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {testimonials.map((item) => (
          <article key={item.name} className="rounded-2xl border border-rose-100 bg-white p-5 shadow-md shadow-rose-100/35">
            <p className="text-sm leading-relaxed text-zinc-700">&ldquo;{item.text}&rdquo;</p>
            <div className="mt-4 border-t border-zinc-100 pt-3">
              <p className="text-sm font-black text-zinc-900">{item.name}</p>
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">{item.context}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
