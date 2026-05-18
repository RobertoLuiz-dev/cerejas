"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LandingSlide } from "@/components/landing/data";

const AUTO_SLIDE_MS = 10000;
const AUTO_SLIDE_ENABLED = true;

type HeroSectionProps = {
  slides: LandingSlide[];
};

function renderSlideContent(slide: LandingSlide) {
  switch (slide.kind) {
    case "intro":
      return (
        <div className="grid gap-3 sm:grid-cols-3">
          {slide.stats.map((item) => (
            <div key={item.label} className="rounded-2xl border border-white/20 bg-white/10 px-4 py-4 backdrop-blur-sm">
              <p className="text-2xl font-black text-white">{item.value}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-white/70">{item.label}</p>
            </div>
          ))}
        </div>
      );
    case "products":
      return (
        <div className="grid gap-4 md:grid-cols-3">
          {slide.items.slice(0, 3).map((item) => (
            <article key={item.title} className="rounded-2xl border border-rose-100 bg-white/94 p-3 shadow-md shadow-rose-100/40">
              <Image
                src={item.image}
                alt={item.title}
                width={320}
                height={220}
                sizes="(max-width: 768px) 100vw, 30vw"
                className="h-32 w-full rounded-xl object-cover"
              />
              <h3 className="mt-3 text-base font-black text-zinc-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.description}</p>
            </article>
          ))}
        </div>
      );
    case "catalog":
      return (
        <div className="grid gap-4 md:grid-cols-3">
          {slide.groups.map((group) => (
            <article key={group.category} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <h3 className="text-sm font-black uppercase tracking-[0.14em] text-white/90">{group.category}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.items.slice(0, 5).map((item) => (
                  <span key={`${group.category}-${item}`} className="rounded-full border border-white/20 bg-white/12 px-3 py-1 text-xs font-semibold text-white/88">
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      );
    case "events":
      return (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {slide.items.map((item) => (
            <p key={item} className="rounded-full border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm">
              {item}
            </p>
          ))}
        </div>
      );
    case "testimonials":
      return (
        <div className="grid gap-4 md:grid-cols-2">
          {slide.items.slice(0, 2).map((item) => (
            <article key={item.name} className="rounded-2xl border border-white/18 bg-white/10 p-5 backdrop-blur-sm">
              <p className="text-sm leading-relaxed text-white/90">&ldquo;{item.text}&rdquo;</p>
              <div className="mt-4 border-t border-white/15 pt-3">
                <p className="font-black text-white">{item.name}</p>
                <p className="text-xs uppercase tracking-[0.14em] text-white/65">{item.context}</p>
              </div>
            </article>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export function HeroSection({ slides }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isAutoPaused, setIsAutoPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const pauseTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!AUTO_SLIDE_ENABLED || prefersReducedMotion || isAutoPaused) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveSlide((previous) => (previous + 1) % slides.length);
    }, AUTO_SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [isAutoPaused, prefersReducedMotion, slides.length]);

  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) {
        window.clearTimeout(pauseTimeoutRef.current);
      }
    };
  }, []);

  const activeContent = slides[activeSlide];
  const isLightTone = activeContent.tone === "light";
  const isRightAlignedSlide = activeContent.kind === "events" || activeContent.kind === "testimonials";
  const ctaBaseClasses = "rounded-full border px-10 py-3 text-base font-black uppercase leading-none tracking-wide transition";
  const textAlignClass = activeContent.layout?.textAlign ?? (isRightAlignedSlide ? "text-right" : "text-left");
  const titleToneClass = activeContent.layout?.titleToneClass ?? (isLightTone ? "text-zinc-900" : "text-white");
  const descriptionToneClass = activeContent.layout?.descriptionToneClass ?? (isLightTone ? "text-zinc-700" : "text-zinc-100");
  const contentJustifyClass = activeContent.layout?.contentJustify ?? "justify-end";
  const ctaAlignClass = activeContent.layout?.ctaAlign ?? "justify-end";
  const dotsAlignClass = activeContent.layout?.dotsAlign ?? "justify-start";
  const shouldAnimateDots = AUTO_SLIDE_ENABLED && !prefersReducedMotion;
  const primaryCtaToneClasses = isLightTone
    ? "border-rose-200/60 bg-white/70 text-zinc-900 hover:bg-white"
    : "border-rose-200/60 bg-white/10 text-white hover:bg-white/20";
  const secondaryCtaToneBorderClass = "border-rose-200/60";

  function pauseAutoplay(duration = 12000) {
    setIsAutoPaused(true);

    if (pauseTimeoutRef.current) {
      window.clearTimeout(pauseTimeoutRef.current);
    }

    pauseTimeoutRef.current = window.setTimeout(() => {
      setIsAutoPaused(false);
    }, duration);
  }

  function handleSlideChange(index: number) {
    setActiveSlide(index);
    pauseAutoplay();
  }

  function handleKeyNavigation(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      handleSlideChange((activeSlide + 1) % slides.length);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      handleSlideChange((activeSlide - 1 + slides.length) % slides.length);
    }
  }

  return (
    <section
      className="relative min-h-[calc(100svh-5rem)] overflow-hidden"
      onMouseEnter={() => setIsAutoPaused(true)}
      onMouseLeave={() => setIsAutoPaused(false)}
      onFocusCapture={() => setIsAutoPaused(true)}
      onBlurCapture={() => setIsAutoPaused(false)}
      onKeyDown={handleKeyNavigation}
      tabIndex={0}
      aria-label="Apresentacao principal da landing"
    >
        <div className="absolute inset-0">
          {slides.map((slide, index) => (
            <div
              key={slide.title}
              className={`absolute inset-0 transition-opacity duration-700 ${
                index === activeSlide ? "opacity-100" : "opacity-0"
              }`}
              aria-hidden={index !== activeSlide}
            >
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,6,12,0.65)_0%,rgba(48,21,33,0.60)_45%,rgba(48,21,33,0.18)_75%,transparent_100%)]" />
        </div>

        <div className="relative mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-6xl items-stretch px-6 py-10 sm:px-[70px] sm:py-14">
          <div className={`flex w-full flex-col ${activeContent.layout?.gap ?? "gap-7"} ${activeContent.layout?.justify ?? "justify-start"} ${isLightTone ? "text-zinc-900" : "text-white"}`}>
            <h1 className={`font-[var(--font-playfair)] text-4xl leading-[0.95] sm:text-5xl lg:text-7xl ${titleToneClass} ${textAlignClass}`}>
              {activeContent.title}
            </h1>

            <p className={`text-base leading-relaxed sm:text-lg ${descriptionToneClass} ${textAlignClass}`}>{activeContent.description}</p>

            <div className={`flex flex-1 flex-col ${contentJustifyClass}`}>{renderSlideContent(activeContent)}</div>

            <div className={`flex flex-wrap items-center gap-4 ${ctaAlignClass}`}>
              <Link
                href={activeContent.primaryHref}
                className={`${ctaBaseClasses} ${primaryCtaToneClasses}`}
              >
                {activeContent.primaryLabel}
              </Link>
              <Link
                href={activeContent.secondaryHref}
                scroll={false}
                className={`${ctaBaseClasses} bg-rose-600 text-white shadow-lg shadow-rose-900/30 hover:bg-rose-700 ${secondaryCtaToneBorderClass}`}
              >
                {activeContent.secondaryLabel}
              </Link>
            </div>

            <div className={`flex pt-1 ${dotsAlignClass}`}>
              <div className="flex w-28 items-center justify-end gap-1">
                {slides.map((slide, index) => (
                  <button
                    key={`dot-${slide.title}`}
                    type="button"
                    aria-label={`Ir para slide ${index + 1}`}
                    aria-pressed={index === activeSlide}
                    onClick={() => handleSlideChange(index)}
                    className="relative flex h-4 shrink-0 items-center justify-end focus:outline-none"
                  >
                    {index === activeSlide ? (
                      <span
                        key={`shrink-${activeSlide}`}
                        className="dot-shrink block h-3.5 rounded-full bg-rose-500"
                        style={{
                          animationDuration: `${AUTO_SLIDE_MS}ms`,
                          animationPlayState: shouldAnimateDots && !isAutoPaused ? "running" : "paused",
                        }}
                      />
                    ) : (
                      <span className="block h-3.5 w-3.5 rounded-full bg-white/50" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
    </section>
  );
}
