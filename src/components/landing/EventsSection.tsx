import Image from "next/image";
import Link from "next/link";

type EventsSectionProps = {
  events: string[];
};

export function EventsSection({ events }: EventsSectionProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 pb-18 scroll-mt-[140px]" id="eventos">
      <div className="overflow-hidden rounded-3xl border border-rose-100 bg-white/90 shadow-xl shadow-rose-100/40">
        <div className="relative px-6 py-10 md:px-10">
          <Image
            src="/marca-dagua.jpeg"
            alt="Kits de palha italiana prontos para entrega"
            width={1200}
            height={420}
            className="absolute inset-0 h-full w-full object-cover opacity-18"
          />
          <div className="absolute inset-0 bg-white/88" />
          <div className="relative">
            <h2 className="font-[var(--font-playfair)] text-3xl text-zinc-900 sm:text-4xl">Para cada tipo de evento</h2>
            <p className="mt-2 max-w-2xl text-zinc-700">
              Planeamos o volume, combinamos sabores e alinhamos a apresentação dando a cada entrega padrao e impacto visual.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {events.map((event) => (
                <p
                  key={event}
                  className="rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 shadow-sm"
                >
                  {event}
                </p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <Link
                href="/?auth=1&callbackUrl=/portal"
                scroll={false}
                className="rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
              >
                Reservar data
              </Link>
            
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
