import { Reveal } from './Reveal';
import { ROOMS, type Room } from '../data/museum';

/**
 * The six thematic rooms as physical archways: daylight spills from each
 * door. One identity blue for every arch — the room's own depth of blue
 * (and a single ember, for the Solidarités) lives in the details.
 */
function RoomArch({ room, delay }: { room: Room; delay: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <article className="group relative flex h-full flex-col">
        {/* the archway */}
        <div
          className="arch relative h-44 overflow-hidden border border-[hsl(226_45%_22%)] transition-transform duration-500 group-hover:-translate-y-1.5"
          style={{
            background: 'linear-gradient(180deg, hsl(228 56% 18%) 0%, hsl(226 54% 26%) 58%, hsl(224 48% 32%) 100%)',
            boxShadow: 'inset 0 -30px 44px rgba(8, 14, 34, 0.55), 0 18px 40px -20px rgba(18, 30, 56, 0.45)',
          }}
        >
          {/* light spilling from inside the room */}
          <div
            className="absolute inset-x-6 bottom-0 top-8"
            style={{
              background: 'linear-gradient(180deg, rgba(244, 249, 255, 0.95), rgba(244, 249, 255, 0.22) 70%, transparent)',
              borderRadius: '999px 999px 0 0',
            }}
            aria-hidden="true"
          />
          <span
            className="font-serif absolute bottom-2 left-1/2 -translate-x-1/2 text-5xl leading-none text-[#e8effa]"
            aria-hidden="true"
          >
            {room.index}
          </span>
        </div>

        {/* the room label */}
        <div className="frame-mat -mt-2 flex flex-1 flex-col p-7 md:p-8">
          <h3 className="font-display text-[1.55rem] font-medium leading-tight text-[hsl(var(--ink))]">
            {room.name}
          </h3>
          <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.2em]" style={{ color: `hsl(${room.hue})` }}>
            {room.subtitle}
          </p>

          <blockquote
            className="font-serif mt-5 border-l-2 pl-4 text-[1.15rem] leading-relaxed text-[hsl(var(--ink))]"
            style={{ borderColor: `hsl(${room.hue} / 0.55)` }}
          >
            {room.quote}
          </blockquote>

          <ul className="mt-6 space-y-4 border-t border-[hsl(var(--border))] pt-6">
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
          <p className="mb-4 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--blue-deep))]">
            Expositions permanentes
          </p>
          <h2 className="font-display text-4xl font-medium leading-tight text-[hsl(var(--ink))] md:text-6xl">
            Six salles, <em className="font-serif text-accent">six lumières</em> de l’Humain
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
