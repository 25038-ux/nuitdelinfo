import { useEffect, useState } from 'react';
import { Play, Zap, ZapOff } from 'lucide-react';
import { isReducedMotion, setForcedReducedMotion, subscribeReducedMotion } from '../lib/motion';
import { scrollToTarget } from '../lib/scroll';

const NAV = [
  { href: '#frise', label: 'La Frise' },
  { href: '#salles', label: 'Les Salles' },
  { href: '#collections', label: 'Collections' },
  { href: '#epilogue', label: 'Épilogue' },
];

export function SiteHeader({ progress, onStartTour }: { progress: number; onStartTour: () => void }) {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 32);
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
        scrolled ? 'border-b border-[hsl(var(--border))] bg-[#f5f8fb]/92 py-2.5 shadow-[0_8px_30px_-18px_rgba(18,30,56,0.35)] backdrop-blur-sm' : 'bg-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <a
          href="#hall"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('#hall', 1.6);
          }}
          className="group flex items-center gap-3"
        >
          {/* the museum's mark — one blue square, one white letter */}
          <span className="font-serif grid size-9 place-items-center rounded-[3px] bg-[hsl(var(--blue-ink))] text-xl leading-none text-[#eef3fb] transition-transform duration-500 group-hover:-rotate-6">
            M
          </span>
          <span className="leading-tight">
            <span className="font-display block text-[15px] font-semibold tracking-wide text-[hsl(var(--ink))]">
              Musée des Réussites
            </span>
            <span className="block text-[11px] uppercase tracking-[0.28em] text-[hsl(var(--muted))]">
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
              className="text-[13px] uppercase tracking-[0.18em] text-[hsl(var(--muted))] underline-offset-4 transition-colors duration-300 hover:text-[hsl(var(--blue-deep))] hover:underline hover:decoration-[hsl(var(--blue-deep)/0.5)]"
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
            className="grid size-9 place-items-center rounded-full border border-[hsl(var(--border))] text-[hsl(var(--muted))] transition-colors duration-300 hover:border-[hsl(var(--blue-deep)/0.5)] hover:text-[hsl(var(--blue-deep))]"
          >
            {reduced ? <ZapOff className="size-4" aria-hidden="true" /> : <Zap className="size-4" aria-hidden="true" />}
            <span className="sr-only">{reduced ? 'Réactiver les animations' : 'Réduire les animations'}</span>
          </button>
          <button
            type="button"
            onClick={onStartTour}
            className="flex items-center gap-2 rounded-full bg-[hsl(var(--blue))] px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#f0f5ff] transition-all duration-300 hover:bg-[hsl(var(--blue-hover))] hover:shadow-[0_10px_26px_-10px_hsl(var(--blue)/0.6)]"
          >
            <Play className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Visite guidée</span>
            <span className="sm:hidden">Visite</span>
          </button>
        </div>
      </div>

      {/* reading progress — one blue line, nothing else */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-[hsl(var(--border))]" aria-hidden="true">
        <div
          className="h-full bg-[hsl(var(--blue))] transition-[width] duration-150"
          style={{ width: `${Math.round(progress * 1000) / 10}%` }}
        />
      </div>
    </header>
  );
}
