import { useEffect, useState } from 'react';
import { Landmark, Play, Zap, ZapOff } from 'lucide-react';
import { isReducedMotion, setForcedReducedMotion, subscribeReducedMotion } from '../lib/motion';
import { scrollToTarget } from '../lib/scroll';

const NAV = [
  { href: '#frise', label: 'La Frise' },
  { href: '#salles', label: 'Les Salles' },
  { href: '#collections', label: 'Collections' },
  { href: '#epilogue', label: 'Épilogue' },
];

export function SiteHeader({ progress, onStartTour }: { progress: number; onStartTour: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [reduced, setReduced] = useState(isReducedMotion());

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener('scroll', onScroll, { passive: true });
    const unsub = subscribeReducedMotion(setReduced);
    return () => {
      window.removeEventListener('scroll', onScroll);
      unsub();
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? 'glass py-2.5' : 'bg-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('#hero', 1.6);
          }}
          className="group flex items-center gap-2.5"
        >
          <span className="grid size-9 place-items-center rounded-full border border-emerald-300/40 bg-emerald-300/10 text-emerald-200 transition-transform duration-500 group-hover:rotate-[20deg]">
            <Landmark className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="font-display block text-[15px] font-semibold tracking-wide text-[hsl(var(--ink))]">
              Musée des Réussites
            </span>
            <span className="block text-[11px] uppercase tracking-[0.28em] text-[hsl(var(--ink-dim))]">
              de l’Humanité · 2006—2046
            </span>
          </span>
        </a>

        <nav aria-label="Navigation principale" className="hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget(item.href, 1.8);
              }}
              className="text-[13px] uppercase tracking-[0.18em] text-[hsl(var(--ink-dim))] transition-colors duration-300 hover:text-emerald-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setForcedReducedMotion(!reduced)}
            aria-pressed={reduced}
            title={reduced ? 'Réactiver les animations' : 'Réduire les animations'}
            className="grid size-9 place-items-center rounded-full border border-white/15 text-[hsl(var(--ink-dim))] transition-colors duration-300 hover:border-emerald-300/50 hover:text-emerald-200"
          >
            {reduced ? <ZapOff className="size-4" aria-hidden="true" /> : <Zap className="size-4" aria-hidden="true" />}
            <span className="sr-only">{reduced ? 'Réactiver les animations' : 'Réduire les animations'}</span>
          </button>
          <button
            type="button"
            onClick={onStartTour}
            className="flex items-center gap-2 rounded-full bg-emerald-300 px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-emerald-950 transition-all duration-300 hover:bg-emerald-200 hover:shadow-[0_0_30px_hsl(152_76%_55%/0.4)]"
          >
            <Play className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Visite guidée</span>
            <span className="sm:hidden">Visite</span>
          </button>
        </div>
      </div>

      {/* reading progress */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-white/5" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 transition-[width] duration-150"
          style={{ width: `${Math.round(progress * 1000) / 10}%` }}
        />
      </div>
    </header>
  );
}
