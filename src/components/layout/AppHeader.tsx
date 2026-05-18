"use client";

import Image from "next/image";
import Link from "next/link";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-rose-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-1">
        <Link href="/" className="flex items-center gap-3 transition hover:opacity-80">
          <Image
            src="/logo-cerejas.svg"
            alt="Logotipo Cerejas Doceria"
            width={205}
            height={56}
            className="h-9 w-auto"
            priority
          />
        </Link>

        <div className="flex items-center gap-8">
          <Link href="/shop" className="transition hover:text-rose-700">
            Loja
          </Link>
          <Link
            href="/?auth=1&callbackUrl=/shop"
            scroll={false}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-zinc-800 transition hover:border-zinc-400"
          >
            Minha conta
          </Link>
        </div>
      </div>
    </header>
  );
}
