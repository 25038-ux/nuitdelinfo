import { createElement } from 'react';
import { Reveal } from './Reveal';
import { iconFor } from '../lib/icons';
import { ROOMS, type Room } from '../data/museum';

/**
 * The six thematic rooms as physical archways: light spills from each door,
 * tinted with the room's pigment — terracotta, sage, slate, ochre…
 */
function RoomArch({ room, delay }: { room: Room; delay: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <article className="group relative flex h-full flex-col">
        {/* the archway — one identity green; the room's pigment lives in the details */}
        <div
          className="arch relative h-44 overflow-hidden border border-[hsl(154_30%_24%)] transition-transform duration-500 group-hover:-translate-y-1.5"
          style={{
            background: 'linear-gradient(180deg, hsl(154 44% 17%) 0%, hsl(152 40% 24%) 58%, hsl(150 34% 30%) 100%)',
            boxShadow: 'inset 0 -30px 44px rgba(9, 30, 20, 0.5), 0 18px 40px -20px rgba(30, 45, 30, 0.45)',
          }}
        >
          {/* light spilling from inside the room */}
          <div
            className="absolute inset-x-6 bottom-0 top-8"
            style={{
              background: 'linear-gradient(180deg, rgba(255, 246, 222, 0.95), rgba(255, 246, 222, 0.25) 70%, transparent)',
              borderRadius: '999px 999px 0 0',
            }}
            aria-hidden="true"
          />
          <span
            className="absolute left-1/2 top-7 grid size-12 -translate-x-1/2 place-items-center rounded-full bg-[#fbf7ec] shadow-[0_6px_18px_rgba(60,50,25,0.3)]"
            style={{ color: `hsl(${room.hue})` }}
          >
            {createElement(iconFor(room.icon), { className: 'size-5', 'aria-hidden': true })}
          </span>
          <span
            className="font-display absolute bottom-3 left-1/2 -translate-x-1/2 text-4xl italic text-[#f6efdd]"
            aria-hidden="true"
          >
            {room.index}
          </span>
        </div>

        {/* the room label */}
        <div className="frame-mat -mt-2 flex flex-1 flex-col p-7 md:p-8">
          <h3 className="font-display text-[1.65rem] font-medium leading-tight text-[hsl(var(--ink))]">
            {room.name}
          </h3>
          <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.2em]" style={{ color: `hsl(${room.hue})` }}>
            {room.subtitle}
          </p>

          <blockquote
            className="font-display mt-5 border-l-2 pl-4 text-[1.05rem] font-light italic leading-relaxed text-[hsl(var(--ink))]"
            style={{ borderColor: `hsl(${room.hue} / 0.6)` }}
          >
            {room.quote}
          </blockquote>

          <ul className="mt-6 space-y-4 border-t border-[hsl(42_18%_86%)] pt-6">
            {room.exhibits.map((exhibit) => (
              <li key={exhibit.name}>
                <p className="flex items-center gap-2.5 text-[14.5px] font-semibold text-[hsl(var(--ink))]">
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ background: `hsl(${room.hue})` }}
                    aria-hidden="true"
                  />
                  {exhibit.name}
                </p>
                <p className="mt-1 pl-4 text-[13px] leading-relaxed text-[hsl(var(--muted))]">{exhibit.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </Reveal>
  );
}

export function RoomsSection() {
  return (
    <section id="salles" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-32 md:px-8 md:py-44" aria-label="Les six salles thématiques">
      <Reveal>
        <header className="mb-16 max-w-3xl md:mb-24">
          <p className="mb-4 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--brass-deep))]">
            Expositions permanentes
          </p>
          <h2 className="font-display text-4xl font-medium leading-tight text-[hsl(var(--ink))] md:text-6xl">
            Six salles, <em className="text-brass">six lumières</em> de l’Humain
          </h2>
          <p className="mt-6 text-base leading-relaxed text-[hsl(var(--muted))] md:text-lg">
            Derrière chaque arcade, une grande aventure : l’énergie, le vivant, l’espace,
            l’intelligence, la solidarité — et les hasards heureux sans lesquels rien de
            tout cela n’aurait existé.
          </p>
        </header>
      </Reveal>

      <div className="grid gap-x-6 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
        {ROOMS.map((room, i) => (
          <RoomArch key={room.id} room={room} delay={(i % 3) * 110} />
        ))}
      </div>
    </section>
  );
}
