import { createElement, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { History, Sparkle, Telescope, type LucideIcon } from 'lucide-react';
import { MILESTONES, type Era, type Milestone } from '../data/museum';
import { isReducedMotion, subscribeReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const ERA_STYLE: Record<Era, { chip: string; label: string }> = {
  souvenirs: { chip: 'border-cyan-300/40 text-cyan-200', label: 'Souvenirs' },
  present: { chip: 'border-amber-200/50 text-amber-200', label: 'Vous êtes ici' },
  avenir: { chip: 'border-emerald-300/40 text-emerald-200', label: 'Horizons' },
};

const ERA_ICON: Record<Era, LucideIcon> = {
  souvenirs: History,
  present: Sparkle,
  avenir: Telescope,
};

function MilestoneCard({ milestone, big = false }: { milestone: Milestone; big?: boolean }) {
  const era = ERA_STYLE[milestone.era];
  return (
    <article
      className={`group relative flex shrink-0 flex-col justify-between rounded-3xl border border-white/10 bg-[hsl(168_38%_7%/0.66)] p-7 backdrop-blur-md transition-colors duration-500 hover:border-emerald-200/35 md:p-9 ${
        big ? 'h-[62svh] min-h-[380px] w-[82vw] max-w-[480px] md:h-[58vh]' : 'w-full'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span
            className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] ${era.chip}`}
          >
            {milestone.tag}
          </span>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[hsl(var(--ink-dim))]">
            {era.label}
          </span>
        </div>
        <p className="font-display mt-7 text-6xl font-light tracking-tight text-[hsl(var(--ink))] md:text-7xl">
          {milestone.year}
        </p>
        <h3 className="font-display mt-3 text-2xl font-medium italic leading-snug text-emerald-100 md:text-[1.7rem]">
          {milestone.title}
        </h3>
      </div>
      {big && (
        <div className="my-auto flex justify-center py-5" aria-hidden="true">
          {createElement(ERA_ICON[milestone.era], {
            className:
              'size-20 text-white/[0.07] transition-all duration-700 group-hover:scale-110 group-hover:text-emerald-200/20',
          })}
        </div>
      )}
      <p className="mt-6 text-sm leading-relaxed text-[hsl(var(--ink-dim))] md:text-[15px]">
        {milestone.text}
      </p>
      <span
        className="pointer-events-none absolute -inset-px -z-10 rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: 'radial-gradient(60% 60% at 50% 0%, hsl(152 76% 55% / 0.14), transparent 70%)' }}
        aria-hidden="true"
      />
    </article>
  );
}

export function TimelineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [year, setYear] = useState(2006);
  const [reduced, setReduced] = useState(isReducedMotion());

  useEffect(() => subscribeReducedMotion(setReduced), []);

  useEffect(() => {
    if (reduced || !sectionRef.current || !trackRef.current) return;

    const ctx = gsap.context(() => {
      const track = trackRef.current!;
      const distance = () => track.scrollWidth - window.innerWidth;

      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => setYear(Math.round(2006 + self.progress * 40)),
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced]);

  const eraLabel = year < 2026 ? 'Souvenirs' : year === 2026 ? 'Présent' : 'Horizons';

  if (reduced) {
    // Static, fully accessible fallback: a calm vertical reading of the same frise.
    return (
      <section id="frise" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-28" aria-label="La frise des quarante ans">
        <header className="mb-14">
          <p className="mb-4 text-[12px] uppercase tracking-[0.42em] text-teal-200/70">Galerie centrale</p>
          <h2 className="font-display text-4xl font-medium text-[hsl(var(--ink))] md:text-6xl">
            La Frise des Quarante Ans
          </h2>
        </header>
        <ol className="space-y-6">
          {MILESTONES.map((m) => (
            <li key={m.year}>
              <MilestoneCard milestone={m} />
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section id="frise" ref={sectionRef} className="relative h-svh overflow-hidden" aria-label="La frise des quarante ans">
      <div className="flex h-full flex-col justify-center">
        <header className="mx-auto w-full max-w-7xl px-5 md:px-8">
          <p className="mb-3 text-[12px] uppercase tracking-[0.42em] text-teal-200/70">Galerie centrale</p>
          <h2 className="font-display text-4xl font-medium text-[hsl(var(--ink))] md:text-6xl">
            La Frise des <em className="shimmer-text">Quarante Ans</em>
          </h2>
        </header>

        <div ref={trackRef} className="mt-10 flex w-max items-stretch gap-6 pl-5 pr-[40vw] md:mt-14 md:pl-8">
          {MILESTONES.map((m) => (
            <MilestoneCard key={m.year} milestone={m} big />
          ))}
        </div>

        {/* year readout */}
        <div className="mx-auto mt-12 flex w-full max-w-7xl items-center gap-5 px-5 md:px-8" aria-hidden="true">
          <span className="font-display min-w-[3.2ch] text-3xl italic text-amber-200">{year}</span>
          <span className="text-[11px] uppercase tracking-[0.3em] text-[hsl(var(--ink-dim))]">{eraLabel}</span>
          <div className="hairline flex-1" />
          <span className="text-[11px] uppercase tracking-[0.3em] text-[hsl(var(--ink-dim))]">2006 → 2046</span>
        </div>
      </div>
    </section>
  );
}
