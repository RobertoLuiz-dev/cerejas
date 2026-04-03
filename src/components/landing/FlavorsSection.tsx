import Image from "next/image";
import { FlavorGroup } from "@/components/landing/data";

type FlavorsSectionProps = {
  groups: FlavorGroup[];
};

export function FlavorsSection({ groups }: FlavorsSectionProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-18 scroll-mt-[140px]" id="sabores">
      <div className="relative overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-xl shadow-rose-100/35">
        <Image
          src="/kit-palha-2.jpeg"
          alt="Fundo elegante inspirado na identidade da marca Cerejas"
          width={1200}
          height={760}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-[0.16]"
        />
        <div className="absolute inset-0 bg-white/84" />

        <div className="relative px-6 py-10 md:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-[var(--font-playfair)] text-3xl text-zinc-900 sm:text-4xl">Catálogo</h2>
            
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {groups.map((group) => (
              <article key={group.category} className="rounded-2xl border border-rose-100 bg-white/95 p-5 shadow-sm">
                <h3 className="text-base font-black text-zinc-900">{group.category}</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={`${group.category}-${item}`}
                      className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
