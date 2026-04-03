import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="border-t border-rose-100 bg-white/85">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-8 md:flex-row md:items-center md:justify-between">
        <div>
          <Image src="/logo-cerejas.svg" alt="Logotipo Cerejas" width={205} height={56} className="h-10 w-auto" />
          <p className="mt-1 text-sm text-zinc-600">Para celebrar momentos inesquecíveis.</p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://landing-page-roberto-luiz.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center text-sm font-semibold text-zinc-700 transition-all duration-300 hover:-translate-y-0.5 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/70 focus-visible:ring-offset-2"
            aria-label="Abrir landing page de Roberto Luiz"
          >
            Developed by Roberto Luiz
            <span className="pointer-events-none absolute -bottom-0.5 left-0 h-0.5 w-full origin-left scale-x-0 bg-gradient-to-r from-rose-500 to-rose-300 transition-transform duration-300 group-hover:scale-x-100" />
          </a>
        </div>
      </div>
    </footer>
  );
}
