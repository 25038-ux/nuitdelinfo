import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ArrowDown, Map, Play } from 'lucide-react';
import { isReducedMotion } from '../lib/motion';
import { scrollToTarget } from '../lib/scroll';
import { MUSEUM_SPAN } from '../data/museum';

export function Hero({ onStartTour }: { onStartTour: () => void }) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isReducedMotion() || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-hero="overline"]', { y: 24, opacity: 0, duration: 0.9, delay: 0.25 })
        .from('[data-hero="line"]', { y: 90, opacity: 0, duration: 1.15, stagger: 0.14 }, '-=0.5')
        .from('[data-hero="meta"]', { y: 30, opacity: 0, duration: 0.9 }, '-=0.55')
        .from('[data-hero="cta"]', { y: 24, duration: 0.8, stagger: 0.1 }, '-=0.5')
        .from('[data-hero="hint"]', { opacity: 0, duration: 1 }, '-=0.2');
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={rootRef}
      className="relative flex min-h-svh flex-col items-center justify-center px-5 py-24 text-center md:py-28"
      aria-label="Hall d'entrée du musée"
    >
      {/* soft scrim so the nebula never swallows the title */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 46% at 50% 46%, rgba(3, 12, 9, 0.66) 0%, rgba(3, 12, 9, 0.28) 55%, transparent 78%)',
        }}
        aria-hidden="true"
      />
      <p
        data-hero="overline"
        className="mb-7 flex items-center gap-3 text-[12px] uppercase tracking-[0.42em] text-emerald-200/80 md:text-[13px]"
      >
        <span className="hairline w-10 md:w-16" aria-hidden="true" />
        Nuit de l’Info 2026 · 20ᵉ édition
        <span className="hairline w-10 md:w-16" aria-hidden="true" />
      </p>

      <h1 className="font-display max-w-6xl text-balance text-[13vw] font-medium leading-[0.98] tracking-tight text-[hsl(var(--ink))] sm:text-[11vw] lg:text-[7.5rem]">
        <span data-hero="line" className="block">
          Le Musée des
        </span>
        <span data-hero="line" className="shimmer-text block italic">
          Réussites
        </span>
        <span data-hero="line" className="block">
          de l’Humanité
        </span>
      </h1>

      <p data-hero="meta" className="mt-8 max-w-xl text-balance text-base leading-relaxed text-[hsl(var(--ink-dim))] md:text-lg">
        Quarante ans d’inventions, de découvertes et d’aventures humaines,
        rapportés d’un voyage en 2046 — avant que les souvenirs ne s’effacent.
      </p>

      <p
        data-hero="meta"
        className="font-display mt-5 text-xl italic tracking-wide text-amber-200/90 text-glow-gold md:text-2xl"
      >
        {MUSEUM_SPAN}
      </p>

      <div className="mt-11 flex flex-col items-center gap-3.5 sm:flex-row">
        <button
          data-hero="cta"
          type="button"
          onClick={() => scrollToTarget('#prologue', 1.8)}
          className="group flex items-center gap-2.5 rounded-full bg-emerald-300 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-emerald-950 transition-all duration-300 hover:bg-emerald-200 hover:shadow-[0_0_44px_hsl(152_76%_55%/0.45)]"
        >
          <Map className="size-4 transition-transform duration-300 group-hover:-rotate-12" aria-hidden="true" />
          Entrer dans le musée
        </button>
        <button
          data-hero="cta"
          type="button"
          onClick={onStartTour}
          className="flex items-center gap-2.5 rounded-full border border-white/20 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[hsl(var(--ink))] transition-all duration-300 hover:border-amber-200/60 hover:text-amber-100"
        >
          <Play className="size-4" aria-hidden="true" />
          Visite guidée
        </button>
      </div>

      <div
        data-hero="hint"
        className="absolute bottom-8 flex flex-col items-center gap-2 text-[hsl(var(--ink-dim))]"
        aria-hidden="true"
      >
        <span className="text-[10px] uppercase tracking-[0.34em]">Faites défiler le temps</span>
        <ArrowDown className="size-4 animate-scroll-hint" />
      </div>
    </section>
  );
}
