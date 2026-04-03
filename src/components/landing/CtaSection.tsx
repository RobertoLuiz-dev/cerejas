import Link from "next/link";

export function CtaSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-20">
      <div className="rounded-3xl border border-rose-100 bg-zinc-900 px-6 py-10 text-zinc-100 md:px-10">
        <h2 className="font-[var(--font-playfair)] text-3xl sm:text-4xl">Pronto para a tua encomenda?</h2>
        <p className="mt-3 max-w-2xl text-zinc-300">
          Em poucos passos já conseguimos entender o teu evento, sugerir combinações e reservar a produção.
        </p>
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <Link
            href="/?auth=1&callbackUrl=/portal"
            scroll={false}
            className="rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-rose-400"
          >
            Iniciar encomenda
          </Link>
        </div>
      </div>
    </section>
  );
}
