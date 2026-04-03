import Image from "next/image";
import Link from "next/link";

export function HeroSection() {
  return (
    <>
      <section className="mx-auto grid min-h-[82vh] w-full max-w-6xl gap-12 px-6 pb-16 pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="space-y-7">
        <p className="inline-flex max-w-full justify-center rounded-full border border-rose-200 bg-white px-3 py-1.5 text-center text-[10px] font-bold uppercase leading-snug tracking-[0.14em] text-rose-700 shadow-sm sm:px-4 sm:py-1 sm:text-xs sm:tracking-[0.2em]">
          artesanais com assinatura premium
        </p>

        <h1 className="font-[var(--font-playfair)] text-4xl leading-tight text-zinc-900 sm:text-5xl lg:text-6xl">
          Prove com os olhos antes da primeira mordida!
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
          Doces gourmet, palhas italianas, kits personalizados e 
          composições para eventos: a Cereja's transforma encomendas em 
          experiências memoráveis com Planeamento claro, Entrega pontual e 
          Acabamento que valoriza cada ocasião. 
        </p>

        <div className="flex flex-wrap justify-end gap-3">
          <Link
            href="/?auth=1&callbackUrl=/portal"
            scroll={false}
            className="rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-300/40 transition hover:bg-rose-700"
          >
            Quero encomendar agora
          </Link>
        </div>

        </div>

        <div className="grid w-full grid-cols-2 gap-4">
          <div className="col-span-2 rounded-3xl bg-white p-3 shadow-xl shadow-rose-100/60 ring-1 ring-zinc-100">
            <Image
              src="/doces-mesa.jpeg"
              alt="Sortido de doces gourmet montados para evento"
              width={780}
              height={420}
              className="h-64 w-full rounded-2xl object-cover"
              priority
            />
          </div>
          <div className="rounded-3xl bg-white p-3 shadow-lg shadow-rose-100/50 ring-1 ring-zinc-100">
            <Image
              src="/photo.jpg"
              alt="Brigadeiros coloridos com acabamento artesanal"
              width={380}
              height={260}
              className="h-44 w-full rounded-2xl object-cover"
            />
          </div>
          <div className="rounded-3xl bg-white p-3 shadow-lg shadow-rose-100/50 ring-1 ring-zinc-100">
            <Image
              src="/cetos-palha-italiana.jpeg"
              alt="Cestos de palha italiana prontos para entrega"
              width={380}
              height={260}
              className="h-44 w-full rounded-2xl object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-16">
        <div className="mx-auto grid w-full max-w-xl grid-cols-3 gap-3 text-sm text-zinc-700">
          <div className="rounded-xl border border-rose-100 bg-white/80 p-3 text-right">
            <p className="text-xl font-black text-rose-700">+ 120</p>
            <p>Encomendas finalizadas</p>
          </div>
          <div className="rounded-xl border border-rose-100 bg-white/80 p-3 text-right">
            <p className="text-xl font-black text-rose-700">24h</p>
            <p>Resposta para briefing</p>
          </div>
          <div className="rounded-xl border border-rose-100 bg-white/80 p-3 text-right">
            <p className="text-xl font-black text-rose-700">4.8 / 5.0</p>
            <p>Avaliação média dos clientes</p>
          </div>
        </div>
      </section>
    </>
  );
}
