import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MoveRight } from 'lucide-react';
import { MILESTONES, WINGS, type Milestone, type Wing } from '../data/museum';
import { isReducedMotion, subscribeReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/* One framed exhibit on the gallery wall                              */
/* ------------------------------------------------------------------ */

function ExhibitFrame({ milestone, wing, big = false }: { milestone: Milestone; wing: Wing; big?: boolean }) {
  const isPresent = milestone.year === 2026;
  return (
    <article
      className={`group relative shrink-0 ${big ? 'mx-7 w-[76vw] max-w-[400px] first:ml-10 last:mr-[38vw]' : 'w-full'}`}
    >
      {/* spotlight wash above the frame */}
      {big && <div className="spotlight pointer-events-none absolute -top-10 left-1/2 h-16 w-[130%] -translate-x-1/2" aria-hidden="true" />}

      {/* the frame — white mat, sky-washed canvas, typography does the work */}
      <div className="frame-mat relative p-5 transition-transform duration-500 group-hover:-translate-y-1 md:p-7">
        <div className="relative flex min-h-[150px] flex-col justify-between border border-[hsl(var(--blue-deep)/0.25)] bg-gradient-to-b from-[#fbfdff] to-[#e9eff7] p-5 md:min-h-[170px] md:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[hsl(var(--muted))]">
              {milestone.tag}
            </span>
            {isPresent && (
              <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[hsl(var(--ember-deep))]">
                <span className="size-1.5 rounded-full bg-[hsl(var(--ember))]" aria-hidden="true" />
                Vous êtes ici
              </span>
            )}
          </div>
          <h3 className="font-serif mt-4 text-[1.7rem] leading-[1.15] text-[hsl(var(--ink))] md:text-[1.75rem]">
            {milestone.title}
          </h3>
        </div>
      </div>

      {/* engraved year plate — blue; ember only for the present */}
      <div className="relative z-10 -mt-4 flex justify-center">
        <span className={`${isPresent ? 'year-plate-ember' : 'year-plate'} font-display rounded-md px-5 py-1.5 text-2xl font-semibold tracking-wide md:text-3xl`}>
          {milestone.year}
        </span>
      </div>

      {/* museum label on the wall */}
      <p className="mx-auto mt-4 max-w-[46ch] text-center text-[13px] leading-relaxed text-[hsl(var(--muted))] md:text-sm">
        {milestone.text}
      </p>

      {/* wing tint, for screen readers the wing name is given by the gallery */}
      <span className="sr-only">
        {wing.name}, {wing.span}
      </span>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Wing entrance sign + portal arch                                    */
/* ------------------------------------------------------------------ */

function WingSign({ wing }: { wing: Wing }) {
  return (
    <div className="relative mx-8 flex w-[240px] shrink-0 flex-col items-center gap-4 self-center border border-[hsl(var(--blue-deep)/0.3)] bg-white/85 px-6 py-9 text-center shadow-[0_14px_36px_-18px_rgba(18,30,56,0.4)] md:w-[260px]">
      <span className="hairline w-16" aria-hidden="true" />
      <span className="font-serif text-6xl leading-none text-[hsl(var(--blue-deep))]">{wing.index}</span>
      <div>
        <p className="font-display text-[1.4rem] font-medium leading-tight text-[hsl(var(--ink))]">{wing.name}</p>
        <p className="mt-1.5 text-[11px] uppercase tracking-[0.3em] text-[hsl(var(--muted))]">{wing.span}</p>
      </div>
      <p className="text-[12.5px] leading-relaxed text-[hsl(var(--muted))]">{wing.note}</p>
      <span className="hairline w-16" aria-hidden="true" />
    </div>
  );
}

function WingPortal({ from, to }: { from: Wing; to: Wing }) {
  return (
    <div className="relative mx-1 flex h-[64%] w-[120px] shrink-0 flex-col items-center justify-end self-center md:w-[150px]" aria-hidden="true">
      <div
        className="arch relative h-full w-full overflow-hidden"
        style={{
          background: `linear-gradient(180deg, #223252 0%, ${to.wall} 90%)`,
          border: '7px solid #cdd7e4',
          borderBottom: 'none',
          boxShadow: 'inset 0 18px 34px rgba(14, 24, 48, 0.45)',
        }}
      >
        <div
          className="absolute inset-x-0 bottom-0 h-1/2"
          style={{ background: `linear-gradient(180deg, transparent, ${to.floor}55)` }}
        />
        <div className="absolute inset-x-0 top-6 flex justify-center">
          <span className="rounded-full bg-white/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--ink))]">
            {to.index}
          </span>
        </div>
      </div>
      <p className="mt-3 flex items-center gap-1.5 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.22em] text-[hsl(var(--muted))]">
        {from.name.split(' ').pop()} <MoveRight className="size-3" /> {to.name.split(' ').pop()}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The Grande Galerie                                                  */
/* ------------------------------------------------------------------ */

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

  const wing = year < 2026 ? WINGS[0] : year === 2026 ? WINGS[1] : WINGS[2];

  if (reduced) {
    // Static, fully accessible promenade through the same three wings.
    return (
      <section id="frise" className="scroll-mt-24 py-28" aria-label="La Grande Galerie — trois ailes">
        <header className="mx-auto mb-16 max-w-3xl px-5">
          <p className="mb-4 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--blue-deep))]">La Grande Galerie</p>
          <h2 className="font-display text-4xl font-medium text-[hsl(var(--ink))] md:text-6xl">
            Trois ailes, <em className="font-serif text-accent">quarante ans</em>
          </h2>
        </header>
        {WINGS.map((w) => (
          <div key={w.era} className="py-10" style={{ background: `linear-gradient(180deg, ${w.wall}, transparent 90%)` }}>
            <div className="mx-auto max-w-5xl px-5">
              <h3 className="font-display text-3xl font-medium text-[hsl(var(--ink))]">
                {w.index} · {w.name} <span className="font-serif ml-2 text-lg text-[hsl(var(--muted))]">{w.span}</span>
              </h3>
              <ol className="mt-8 space-y-8">
                {MILESTONES.filter((m) => m.era === w.era).map((m) => (
                  <li key={m.year}>
                    <ExhibitFrame milestone={m} wing={w} />
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section id="frise" ref={sectionRef} className="relative h-svh overflow-hidden" aria-label="La Grande Galerie — trois ailes">
      {/* gallery header, pinned with the corridor */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto flex max-w-7xl items-end justify-between px-5 pt-20 md:px-8 md:pt-24">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.4em] text-[hsl(var(--blue-deep))]">La Grande Galerie</p>
          <h2 className="font-display text-3xl font-medium text-[hsl(var(--ink))] md:text-5xl">
            Trois ailes, <em className="font-serif text-accent">quarante ans</em>
          </h2>
        </div>
        <div className="hidden text-right md:block" aria-hidden="true">
          <p className="font-serif text-4xl text-[hsl(var(--blue-deep))]">{year}</p>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[hsl(var(--muted))]">{wing.name}</p>
        </div>
      </header>

      {/* the corridor */}
      <div ref={trackRef} className="flex h-full w-max items-stretch pt-28 md:pt-32">
        {WINGS.map((w, wi) => (
          <div key={w.era} className="relative flex h-full items-center" style={{ background: w.wall }}>
            {/* wall / cornice / stone floor of this wing */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute inset-x-0 top-0 h-[7%]" style={{ background: 'linear-gradient(180deg, rgba(60,80,120,0.14), transparent)' }} />
              <div className="absolute inset-x-0 bottom-0 h-[19%]" style={{ background: `linear-gradient(180deg, ${w.floor}cc, ${w.floor})` }} />
              <div className="absolute inset-x-0 bottom-[19%] h-[5px]" style={{ background: 'linear-gradient(180deg, rgba(50,70,105,0.3), rgba(50,70,105,0.08))' }} />
              <div
                className="absolute inset-x-0 bottom-0 h-[19%] opacity-30"
                style={{ background: 'repeating-linear-gradient(90deg, transparent 0 110px, rgba(40,60,95,0.35) 110px 112px)' }}
              />
            </div>

            {wi > 0 && <WingPortal from={WINGS[wi - 1]} to={w} />}
            <WingSign wing={w} />
            {MILESTONES.filter((m) => m.era === w.era).map((m) => (
              <ExhibitFrame key={m.year} milestone={m} wing={w} big />
            ))}
          </div>
        ))}
      </div>

      {/* year readout — dark pill, readable on any floor; an ember thread runs the corridor */}
      <div className="absolute inset-x-0 bottom-5 z-20 mx-auto flex max-w-7xl items-center gap-4 px-5 md:px-8" aria-hidden="true">
        <span className="info-pill font-display flex items-baseline gap-3 rounded-full px-5 py-2">
          <span className="font-serif text-2xl md:text-3xl">{year}</span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.26em]">{wing.name}</span>
        </span>
        <div className="hairline flex-1" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[hsl(var(--muted))]">
          2006 → 2046
        </span>
      </div>
    </section>
  );
}
