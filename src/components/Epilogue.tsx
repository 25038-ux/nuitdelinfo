import { ArrowUp, MoonStar } from 'lucide-react';
import { Reveal } from './Reveal';
import { scrollToTarget } from '../lib/scroll';
import { EPILOGUE_TEXT, EPILOGUE_TITLE } from '../data/museum';

export function Epilogue({ onStartTour }: { onStartTour: () => void }) {
  const [line1, line2] = EPILOGUE_TITLE.split('\n');

  return (
    <section
      id="epilogue"
      className="relative flex min-h-svh scroll-mt-24 flex-col items-center justify-center px-5 py-36 text-center"
      aria-label="Épilogue"
    >
      {/* soft scrim so the blossoming tree never swallows the message */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(58% 46% at 50% 46%, rgba(3, 12, 9, 0.52) 0%, rgba(3, 12, 9, 0.2) 55%, transparent 78%)',
        }}
        aria-hidden="true"
      />
      <Reveal>
        <p className="mb-7 flex items-center justify-center gap-3 text-[12px] uppercase tracking-[0.42em] text-teal-200/70">
          <span className="hairline w-10 md:w-16" aria-hidden="true" />
          Le dernier mot · le premier geste
          <span className="hairline w-10 md:w-16" aria-hidden="true" />
        </p>
      </Reveal>

      <Reveal delay={120}>
        <h2 className="font-display max-w-5xl text-balance text-[11vw] font-medium leading-[1.02] tracking-tight text-[hsl(var(--ink))] sm:text-[8vw] lg:text-[6.2rem]">
          {line1}
          <br />
          <em className="shimmer-text">{line2}</em>
        </h2>
      </Reveal>

      <Reveal delay={240}>
        <p className="mx-auto mt-10 max-w-2xl text-balance text-base leading-relaxed text-[hsl(var(--ink-dim))] md:text-lg">
          {EPILOGUE_TEXT}
        </p>
      </Reveal>

      <Reveal delay={340}>
        <div className="mt-12 flex flex-col items-center gap-3.5 sm:flex-row">
          <button
            type="button"
            onClick={onStartTour}
            className="flex items-center gap-2.5 rounded-full bg-emerald-300 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-emerald-950 transition-all duration-300 hover:bg-emerald-200 hover:shadow-[0_0_44px_hsl(152_76%_55%/0.45)]"
          >
            <MoonStar className="size-4" aria-hidden="true" />
            Refaire la visite
          </button>
          <button
            type="button"
            onClick={() => scrollToTarget('#hero', 2.2)}
            className="flex items-center gap-2.5 rounded-full border border-white/20 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[hsl(var(--ink))] transition-all duration-300 hover:border-amber-200/60 hover:text-amber-100"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            Retourner en 2006
          </button>
        </div>
      </Reveal>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 px-5 py-10 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
        <p className="text-[13px] leading-relaxed text-[hsl(var(--ink-dim))]">
          <span className="font-display text-[15px] italic text-[hsl(var(--ink))]">
            Musée des Réussites de l’Humanité
          </span>
          <br />
          Conçu pendant la Nuit de l’Info 2026 — avec Three.js, GSAP et beaucoup d’espoir.
        </p>
        <p className="text-[11px] uppercase tracking-[0.3em] text-[hsl(var(--ink-dim))]">
          2006 — 2046 · l’avenir s’écrit cette nuit
        </p>
      </div>
    </footer>
  );
}
