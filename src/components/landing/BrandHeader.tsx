"use client";

import Image from "next/image";
import Link from "next/link";

export function BrandHeader() {
  const handleLogoClick = () => {
    window.scrollTo(0, 0);
  };
  return (
    <header className="sticky top-0 z-30 border-b border-rose-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" onClick={handleLogoClick} className="flex items-center gap-3 transition hover:opacity-80">
          <Image
            src="/logo-cerejas.svg"
            alt="Logotipo Cerejas Doceria"
            width={205}
            height={56}
            className="h-9 w-auto"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-zinc-700 md:flex">
          <Link href="/shop" className="transition hover:text-rose-700">
            Shop
          </Link>
          <a href="#produtos" className="transition hover:text-rose-700">
            Produtos
          </a>
          <a href="#sabores" className="transition hover:text-rose-700">
            Sabores
          </a>
          <a href="#eventos" className="transition hover:text-rose-700">
            Eventos
          </a>
          <a href="#depoimentos" className="transition hover:text-rose-700">
            Depoimentos
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/?auth=1&callbackUrl=/shop"
            scroll={false}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-zinc-800 transition hover:border-zinc-400"
          >
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}
