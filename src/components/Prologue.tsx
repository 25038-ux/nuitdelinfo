import { Reveal } from './Reveal';
import { PROLOGUE_LINES } from '../data/museum';

export function Prologue() {
  return (
    <section
      id="prologue"
      className="wall-panel relative scroll-mt-24 border-y border-[hsl(42_18%_86%)]"
      aria-label="Prologue — le voyage en 2046"
    >
      <div className="mx-auto max-w-4xl px-5 py-32 md:py-44">
        <Reveal>
          <p className="mb-4 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--brass-deep))]">
            Le vestibule du temps
          </p>
          <h2 className="font-display text-4xl font-medium leading-tight text-[hsl(var(--ink))] md:text-6xl">
            Ce que vous avez vu <em className="text-brass">là-bas</em>
          </h2>
        </Reveal>

        <div className="mt-16 space-y-14 md:mt-20 md:space-y-20">
          {PROLOGUE_LINES.map((line, i) => (
            <Reveal key={i} delay={i * 90}>
              <div className="flex gap-6 md:gap-10">
                <span
                  className="brass-plate font-display mt-1 grid size-9 shrink-0 place-items-center rounded-md text-sm font-semibold md:size-10"
                  aria-hidden="true"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <p className="font-display text-balance text-2xl font-light leading-snug text-[hsl(var(--ink))] md:text-[2.1rem] md:leading-[1.35]">
                  {line}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200}>
          <p className="mt-20 border-l-2 border-[hsl(var(--brass)/0.6)] pl-6 text-sm leading-relaxed text-[hsl(var(--muted))] md:text-base">
            Archives du voyage — consignées à la hâte, le 3 décembre 2026, quelques minutes avant
            le début de la 20ᵉ Nuit de l’Info. Chaque aile de ce musée est un souvenir sauvé de
            l’oubli.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
