import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ArrowDown, Map, Play } from 'lucide-react';
import { isReducedMotion } from '../lib/motion';
import { scrollToTarget } from '../lib/scroll';
import { MUSEUM_SPAN } from '../data/museum';
import { InkDust } from './InkDust';

/** The great hall — first space inside the museum, after the doors. */
export function Hero({ onStartTour }: { onStartTour: () => void }) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isReducedMotion() || !rootRef.current) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-hall="arch"]', { scaleY: 0.6, opacity: 0, transformOrigin: 'bottom center', duration: 1.4 }, 0)
        .from('[data-hall="overline"]', { y: 20, opacity: 0, duration: 0.8 }, 0.35)
        .from('[data-hall="line"]', { y: 64, opacity: 0, duration: 1.05, stagger: 0.13 }, 0.45)
        .from('[data-hall="meta"]', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, 0.95)
        // Les actions restent lisibles même si une animation est interrompue.
        .from('[data-hall="cta"]', { y: 18, duration: 0.7, stagger: 0.1 }, 1.15);
    }, rootRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hall"
      ref={rootRef}
      className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-24 text-center"
      aria-label="Grand hall du musée"
    >
      {/* architectural backdrop: arches receding under a cloudy sky, ink dust in the light */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          data-hall="arch"
          className="absolute left-1/2 top-1/2 h-[130%] w-[min(92vw,880px)] -translate-x-1/2 -translate-y-1/2 border border-[hsl(var(--blue-deep)/0.18)]"
          style={{ borderRadius: '999px 999px 0 0', borderBottom: 'none' }}
        />
        <div
          data-hall="arch"
          className="absolute left-1/2 top-1/2 h-[108%] w-[min(74vw,660px)] -translate-x-1/2 -translate-y-1/2 border border-[hsl(var(--blue-deep)/0.3)]"
          style={{ borderRadius: '999px 999px 0 0', borderBottom: 'none' }}
        />
        <div
          className="absolute inset-x-0 top-0 h-1/2"
          style={{ background: 'radial-gradient(60% 80% at 50% 0%, hsl(214 85% 86% / 0.55), transparent 70%)' }}
        />
        <div className="absolute inset-x-0 bottom-0 h-24" style={{ background: 'linear-gradient(180deg, transparent, hsl(213 24% 82% / 0.45))' }} />
        <div className="absolute inset-0">
          <InkDust />
        </div>
      </div>

      <p
        data-hall="overline"
        className="mb-5 flex items-center gap-3 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--blue-deep))] md:text-[13px]"
      >
        <span className="hairline w-10 md:w-16" aria-hidden="true" />
        Nuit de l’Info 2026 · 20ᵉ édition
        <span className="hairline w-10 md:w-16" aria-hidden="true" />
      </p>

      <h1 className="hero-title font-display max-w-6xl text-balance text-[12.5vw] font-medium leading-[1.0] tracking-tight text-[hsl(var(--ink))] sm:text-[10vw] lg:text-[6.6rem]">
        <span data-hall="line" className="block">
          Le Musée des
        </span>
        <span data-hall="line" className="font-serif text-accent block text-[1.12em] leading-[0.9]">
          Réussites
        </span>
        <span data-hall="line" className="block">
          de l’Humanité
        </span>
      </h1>

      <p data-hall="meta" className="mt-6 max-w-xl text-balance text-base leading-relaxed text-[hsl(var(--muted))] md:text-lg">
        Quarante ans d’inventions, de découvertes et d’aventures humaines,
        conservés dans trois ailes et six salles — de 2006 à 2046.
      </p>

      <p data-hall="meta" className="font-serif mt-4 text-2xl text-[hsl(var(--blue-deep))] md:text-[1.7rem]">
        {MUSEUM_SPAN}
      </p>

      <div className="mt-8 flex flex-col items-center gap-3.5 sm:flex-row">
        <button
          data-hall="cta"
          type="button"
          onClick={() => scrollToTarget('#prologue', 1.8)}
          className="group flex items-center gap-2.5 rounded-full bg-[hsl(var(--blue))] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[#f0f5ff] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[hsl(var(--blue-hover))] hover:shadow-[0_16px_36px_-12px_hsl(var(--blue)/0.55)]"
        >
          <Map className="size-4 transition-transform duration-300 group-hover:-rotate-12" aria-hidden="true" />
          Commencer la visite
        </button>
        <button
          data-hall="cta"
          type="button"
          onClick={onStartTour}
          className="flex items-center gap-2.5 rounded-full border border-[hsl(var(--blue-deep)/0.45)] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[hsl(var(--blue-deep))] transition-all duration-300 hover:border-[hsl(var(--blue-deep))] hover:bg-[hsl(var(--blue-deep)/0.07)]"
        >
          <Play className="size-4" aria-hidden="true" />
          Visite guidée
        </button>
      </div>

      <div
        data-hall="meta"
        className="absolute bottom-8 flex flex-col items-center gap-2 text-[hsl(var(--muted))]"
        aria-hidden="true"
      >
        <span className="text-[10px] uppercase tracking-[0.34em]">Traverser le vestibule</span>
        <ArrowDown className="size-4 animate-scroll-hint" />
      </div>
    </section>
  );
}
