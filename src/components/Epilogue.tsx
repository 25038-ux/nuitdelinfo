import { ArrowUp, MoonStar } from 'lucide-react';
import { Reveal } from './Reveal';
import { scrollToTarget } from '../lib/scroll';
import { EPILOGUE_TEXT, EPILOGUE_TITLE } from '../data/museum';

export function Epilogue({ onStartTour }: { onStartTour: () => void }) {
  const [line1, line2] = EPILOGUE_TITLE.split('\n');

  return (
    <section
      id="epilogue"
      className="relative flex min-h-svh scroll-mt-24 flex-col items-center justify-center overflow-hidden px-5 py-36 text-center"
      aria-label="Épilogue"
    >
      {/* sunrise through the great oculus */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div
          className="absolute inset-x-0 top-0 h-[70%]"
          style={{ background: 'radial-gradient(55% 75% at 50% 0%, hsl(46 88% 70% / 0.4), transparent 72%)' }}
        />
        <div
          className="absolute left-1/2 top-0 h-[85%] w-[min(70vw,520px)] -translate-x-1/2 border border-[hsl(var(--brass)/0.3)]"
          style={{ borderRadius: '999px 999px 0 0', borderBottom: 'none' }}
        />
      </div>

      <Reveal>
        <p className="mb-7 flex items-center justify-center gap-3 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--brass-deep))]">
          <span className="hairline-brass w-10 md:w-16" aria-hidden="true" />
          Le dernier mot · le premier geste
          <span className="hairline-brass w-10 md:w-16" aria-hidden="true" />
        </p>
      </Reveal>

      <Reveal delay={120}>
        <h2 className="font-display max-w-5xl text-balance text-[11vw] font-medium leading-[1.02] tracking-tight text-[hsl(var(--ink))] sm:text-[8vw] lg:text-[6.2rem]">
          {line1}
          <br />
          <em className="text-brass">{line2}</em>
        </h2>
      </Reveal>

      <Reveal delay={240}>
        <p className="mx-auto mt-10 max-w-2xl text-balance text-base leading-relaxed text-[hsl(var(--muted))] md:text-lg">
          {EPILOGUE_TEXT}
        </p>
      </Reveal>

      <Reveal delay={340}>
        <div className="mt-12 flex flex-col items-center gap-3.5 sm:flex-row">
          <button
            type="button"
            onClick={onStartTour}
            className="flex items-center gap-2.5 rounded-full bg-[hsl(var(--green))] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[#f6efdd] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[hsl(152_45%_27%)] hover:shadow-[0_16px_36px_-12px_hsl(var(--green)/0.55)]"
          >
            <MoonStar className="size-4" aria-hidden="true" />
            Refaire la visite
          </button>
          <button
            type="button"
            onClick={() => scrollToTarget('#hall', 2.2)}
            className="flex items-center gap-2.5 rounded-full border border-[hsl(var(--brass)/0.55)] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[hsl(var(--brass-deep))] transition-all duration-300 hover:border-[hsl(var(--brass))] hover:bg-[hsl(var(--brass)/0.08)]"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            Remonter au hall
          </button>
        </div>
      </Reveal>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[hsl(42_18%_84%)] bg-[#f2ecdd] px-5 py-10 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
        <p className="text-[13px] leading-relaxed text-[hsl(var(--muted))]">
          <span className="font-display text-[15px] italic text-[hsl(var(--ink))]">
            Musée des Réussites de l’Humanité
          </span>
          <br />
          Conçu pendant la Nuit de l’Info 2026 — avec Three.js, GSAP et beaucoup d’espoir.
        </p>
        <p className="text-[11px] uppercase tracking-[0.3em] text-[hsl(var(--muted))]">
          2006 — 2046 · l’avenir s’écrit cette nuit
        </p>
      </div>
    </footer>
  );
}
