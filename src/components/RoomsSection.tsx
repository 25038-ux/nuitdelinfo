import { createElement } from 'react';
import { Reveal } from './Reveal';
import { iconFor } from '../lib/icons';
import { ROOMS, type Room } from '../data/museum';

function RoomCard({ room, delay }: { room: Room; delay: number }) {
  return (
    <Reveal delay={delay}>
      <article
        className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[hsl(168_38%_7%/0.66)] p-8 backdrop-blur-md transition-all duration-500 hover:-translate-y-1.5 md:p-10"
        style={{ ['--hue' as string]: room.hue }}
      >
        <span
          className="pointer-events-none absolute -inset-px rounded-3xl border border-transparent transition-all duration-500 group-hover:border-[hsl(var(--hue)/0.45)] group-hover:shadow-[0_0_60px_hsl(var(--hue)/0.18)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -top-24 right-0 size-64 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-25"
          style={{ background: `hsl(${room.hue})` }}
          aria-hidden="true"
        />

        <div className="flex items-start justify-between">
          <span
            className="grid size-12 place-items-center rounded-2xl border transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
            style={{ borderColor: `hsl(${room.hue} / 0.4)`, color: `hsl(${room.hue})`, background: `hsl(${room.hue} / 0.08)` }}
          >
            {createElement(iconFor(room.icon), { className: 'size-5', 'aria-hidden': true })}
          </span>
          <span className="font-display text-4xl italic text-white/15" aria-hidden="true">
            {room.index}
          </span>
        </div>

        <h3 className="font-display mt-7 text-3xl font-medium leading-tight text-[hsl(var(--ink))]">
          {room.name}
        </h3>
        <p className="mt-2 text-[13px] uppercase tracking-[0.2em]" style={{ color: `hsl(${room.hue} / 0.85)` }}>
          {room.subtitle}
        </p>

        <blockquote className="font-display mt-6 border-l-2 pl-5 text-lg font-light italic leading-relaxed text-[hsl(var(--ink))] opacity-90"
          style={{ borderColor: `hsl(${room.hue} / 0.5)` }}
        >
          {room.quote}
        </blockquote>

        <ul className="mt-8 space-y-5 border-t border-white/10 pt-7">
          {room.exhibits.map((exhibit) => (
            <li key={exhibit.name}>
              <p className="flex items-center gap-2.5 text-[15px] font-semibold text-[hsl(var(--ink))]">
                <span
                  className="size-1.5 shrink-0 rounded-full"
                  style={{ background: `hsl(${room.hue})`, boxShadow: `0 0 10px hsl(${room.hue})` }}
                  aria-hidden="true"
                />
                {exhibit.name}
              </p>
              <p className="mt-1.5 pl-4 text-sm leading-relaxed text-[hsl(var(--ink-dim))]">{exhibit.text}</p>
            </li>
          ))}
        </ul>
      </article>
    </Reveal>
  );
}

export function RoomsSection() {
  return (
    <section id="salles" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-32 md:px-8 md:py-44" aria-label="Les six salles thématiques">
      <Reveal>
        <header className="mb-16 max-w-3xl md:mb-24">
          <p className="mb-4 text-[12px] uppercase tracking-[0.42em] text-teal-200/70">Expositions permanentes</p>
          <h2 className="font-display text-4xl font-medium leading-tight text-[hsl(var(--ink))] md:text-6xl">
            Six salles, <em className="shimmer-text">six façons</em> de croire en l’Humain
          </h2>
          <p className="mt-6 text-base leading-relaxed text-[hsl(var(--ink-dim))] md:text-lg">
            Chaque salle conserve les pièces maîtresses d’une grande aventure : l’énergie, le vivant,
            l’espace, l’intelligence, la solidarité — et les hasards heureux sans lesquels rien de tout
            cela n’aurait existé.
          </p>
        </header>
      </Reveal>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {ROOMS.map((room, i) => (
          <RoomCard key={room.id} room={room} delay={(i % 3) * 110} />
        ))}
      </div>
    </section>
  );
}
