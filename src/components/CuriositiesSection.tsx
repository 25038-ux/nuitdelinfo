import { createElement } from 'react';
import { Reveal } from './Reveal';
import { iconFor } from '../lib/icons';
import { CURIOSITIES } from '../data/museum';

const MARQUEE_WORDS = [
  'échecs fertiles',
  'hasards heureux',
  'concours Lépine',
  'bricolages de génie',
  'nuits blanches',
  'coups de chance gardés',
  'gestes anonymes',
  'inventions modestes',
];

export function CuriositiesSection() {
  return (
    <section id="collections" className="scroll-mt-24 py-32 md:py-44" aria-label="Les collections insolites">
      {/* marquee ribbon */}
      <div className="relative mb-20 overflow-hidden border-y border-white/10 py-4" aria-hidden="true">
        <div className="flex w-max animate-[marquee-x_38s_linear_infinite] gap-10 whitespace-nowrap">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, i) => (
            <span key={i} className="flex items-center gap-10 text-[13px] uppercase tracking-[0.34em] text-[hsl(var(--ink-dim))]">
              {word}
              <span className="text-amber-200/70">✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <header className="mb-16 max-w-3xl md:mb-20">
            <p className="mb-4 text-[12px] uppercase tracking-[0.42em] text-teal-200/70">Expositions éphémères</p>
            <h2 className="font-display text-4xl font-medium leading-tight text-[hsl(var(--ink))] md:text-6xl">
              Les collections <em className="shimmer-text">insolites</em>
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[hsl(var(--ink-dim))] md:text-lg">
              Un musée des réussites serait incomplet sans ses ratés glorieux. Ici, on expose les
              erreurs fécondes, les bricolages de génie et les petits gestes qui ont changé le monde
              sans jamais faire de bruit.
            </p>
          </header>
        </Reveal>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CURIOSITIES.map((item, i) => {
            return (
              <Reveal key={item.title} delay={(i % 3) * 100}>
                <article className="group flex h-full flex-col rounded-3xl border border-white/10 bg-[hsl(168_38%_7%/0.55)] p-7 backdrop-blur-md transition-all duration-500 hover:rotate-[0.6deg] hover:border-amber-200/40 hover:bg-[hsl(168_38%_9%/0.7)] md:p-8">
                  <span className="mb-6 grid size-11 place-items-center rounded-full border border-amber-200/30 bg-amber-200/8 text-amber-200 transition-transform duration-500 group-hover:rotate-12">
                    {createElement(iconFor(item.icon), { className: 'size-5', 'aria-hidden': true })}
                  </span>
                  <h3 className="font-display text-xl font-medium leading-snug text-[hsl(var(--ink))] md:text-[1.35rem]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--ink-dim))]">{item.text}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
