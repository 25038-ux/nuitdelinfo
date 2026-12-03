import { Reveal } from './Reveal';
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
    <section
      id="collections"
      className="wall-panel scroll-mt-24 border-y border-[hsl(var(--border))] py-32 md:py-44"
      aria-label="Les collections insolites"
    >
      {/* whispered ribbon of words */}
      <div className="relative mb-20 overflow-hidden border-y border-[hsl(var(--border))] bg-[#f7fafc] py-4" aria-hidden="true">
        <div className="flex w-max animate-[marquee-x_46s_linear_infinite] gap-10 whitespace-nowrap">
          {[...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, i) => (
            <span key={i} className="flex items-center gap-10 text-[13px] uppercase tracking-[0.34em] text-[hsl(var(--muted))]">
              {word}
              <span className="size-1 rounded-full bg-[hsl(var(--blue-deep)/0.5)]" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <header className="mb-16 max-w-3xl md:mb-20">
            <p className="mb-4 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--blue-deep))]">
              Expositions éphémères
            </p>
            <h2 className="font-display text-4xl font-medium leading-tight text-[hsl(var(--ink))] md:text-6xl">
              Les collections <em className="font-serif text-accent">insolites</em>
            </h2>
            <p className="mt-6 text-base leading-relaxed text-[hsl(var(--muted))] md:text-lg">
              Un musée des réussites serait incomplet sans ses ratés glorieux. Ici, on expose les
              erreurs fécondes, les bricolages de génie et les petits gestes qui ont changé le monde
              sans jamais faire de bruit.
            </p>
          </header>
        </Reveal>

        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {CURIOSITIES.map((item, i) => (
            <Reveal key={item.title} delay={(i % 3) * 100} className="h-full">
              {/* exhibit on its plinth — a catalog entry, not a sticker */}
              <article className="group flex h-full flex-col">
                <div className="frame-mat flex flex-1 flex-col p-7 transition-transform duration-500 group-hover:-translate-y-1.5 md:p-8">
                  <p className="mb-5 flex items-baseline justify-between border-b border-[hsl(var(--border))] pb-4">
                    <span className="font-serif text-2xl leading-none text-[hsl(var(--blue-deep))]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[hsl(var(--muted))]">
                      Pièce de collection
                    </span>
                  </p>
                  <h3 className="font-display text-xl font-medium leading-snug text-[hsl(var(--ink))] md:text-[1.35rem]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--muted))]">{item.text}</p>
                </div>
                {/* the plinth */}
                <div
                  className="mx-3 h-3 rounded-b-lg border border-t-0 border-[hsl(var(--border))] bg-gradient-to-b from-[#dde4ec] to-[#c9d3e0]"
                  aria-hidden="true"
                />
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
