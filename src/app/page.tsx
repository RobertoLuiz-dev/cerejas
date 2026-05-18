import { Manrope, Playfair_Display } from "next/font/google";
import { landingSlides } from "@/components/landing/data";
import { HeroSection } from "@/components/landing/HeroSection";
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
      <HeroSection slides={landingSlides} />
      <AuthModalGate />
    </main>
  );
}

