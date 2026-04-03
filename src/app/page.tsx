import { Manrope, Playfair_Display } from "next/font/google";
import { products, events, testimonials, menuCatalog } from "@/components/landing/data";
import { BrandHeader } from "@/components/landing/BrandHeader";
import { HeroSection } from "@/components/landing/HeroSection";
import { ProductsSection } from "@/components/landing/ProductsSection";
import { FlavorsSection } from "@/components/landing/FlavorsSection";
import { EventsSection } from "@/components/landing/EventsSection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { CtaSection } from "@/components/landing/CtaSection";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { AuthModalGate } from "@/components/auth/AuthModalGate";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export default function Home() {
  return (
    <main
      className={`${manrope.variable} ${playfair.variable} relative overflow-x-clip bg-[radial-gradient(circle_at_10%_10%,#fff2dc_0%,#fffaf4_42%,#fff7f8_76%,#ffffff_100%)] text-zinc-800`}
    >
      <div aria-hidden className="pointer-events-none absolute -left-24 top-28 h-72 w-72 rounded-full bg-rose-200/35 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 top-[38rem] h-72 w-72 rounded-full bg-amber-200/45 blur-3xl" />
      <BrandHeader />
      <HeroSection />
      <ProductsSection products={products} />
      <FlavorsSection groups={menuCatalog} />
      <EventsSection events={events} />
      <TestimonialsSection testimonials={testimonials} />
      <CtaSection />
      <SiteFooter />
      <AuthModalGate />
    </main>
  );
}

