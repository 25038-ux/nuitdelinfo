import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipForward, X } from 'lucide-react';
import { TOUR_STOPS } from '../data/museum';
import { scrollToTarget } from '../lib/scroll';

export function GuidedTour({ active, onClose }: { active: boolean; onClose: () => void }) {
  if (!active) return null;
  return <TourPanel onClose={onClose} />;
}

function TourPanel({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  const stop = TOUR_STOPS[Math.min(index, TOUR_STOPS.length - 1)];

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Drive the visit: scroll to the current stop, then advance after its dwell time.
  useEffect(() => {
    if (paused) return;
    const current = TOUR_STOPS[index];
    if (!current) {
      onClose();
      return;
    }
    scrollToTarget(current.target, 2.1);
    timerRef.current = window.setTimeout(() => {
      if (index + 1 >= TOUR_STOPS.length) {
        onClose();
      } else {
        setIndex(index + 1);
      }
    }, current.dwellMs);
    return clearTimer;
  }, [index, paused, onClose, clearTimer]);

  // Focus the panel on open; Escape closes; manual scroll pauses the tour.
  useEffect(() => {
    panelRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onUserScroll = () => setPaused(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onUserScroll, { passive: true });
    window.addEventListener('touchmove', onUserScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onUserScroll);
      window.removeEventListener('touchmove', onUserScroll);
    };
  }, [onClose]);

  const skip = useCallback(() => {
    if (index >= TOUR_STOPS.length - 1) {
      clearTimer();
      onClose();
      return;
    }
    clearTimer();
    setPaused(false);
    setIndex(index + 1);
  }, [clearTimer, index, onClose]);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-label={`Visite guidée — étape ${index + 1} sur ${TOUR_STOPS.length} : ${stop.title}`}
      tabIndex={-1}
      className="fixed inset-x-4 bottom-5 z-[60] mx-auto max-w-2xl outline-none md:bottom-8"
    >
      {/* screen-reader narration of the current stop */}
      <p aria-live="polite" className="sr-only">
        {stop.title}. {stop.text}
      </p>

      <div className="frame-mat rounded-3xl p-6 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-[hsl(var(--blue-deep))]">
              Visite guidée · {index + 1} / {TOUR_STOPS.length}
            </p>
            <h3 className="font-display mt-2 text-2xl font-medium italic text-[hsl(var(--ink))]">
              {stop.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-[hsl(var(--border))] text-[hsl(var(--muted))] transition-colors hover:border-[hsl(var(--blue-deep)/0.5)] hover:text-[hsl(var(--blue-deep))]"
            aria-label="Quitter la visite guidée"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[hsl(var(--muted))] md:text-[15px]" aria-hidden="true">
          {stop.text}
        </p>

        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex gap-1.5" aria-hidden="true">
            {TOUR_STOPS.map((s, i) => (
              <span
                key={s.target}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === index ? 'w-7 bg-[hsl(var(--blue))]' : i < index ? 'w-2.5 bg-[hsl(var(--blue)/0.4)]' : 'w-2.5 bg-[hsl(var(--border))]'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--ink))] transition-colors hover:border-[hsl(var(--blue-deep)/0.5)] hover:text-[hsl(var(--blue-deep))]"
            >
              {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
              {paused ? 'Reprendre' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={skip}
              className="flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--ink))] transition-colors hover:border-[hsl(var(--blue-deep)/0.5)] hover:text-[hsl(var(--blue-deep))]"
            >
              <SkipForward className="size-3.5" aria-hidden="true" />
              Suivant
            </button>
          </div>
        </div>

        <p className="mt-4 text-[11px] text-[hsl(var(--muted))]">
          Astuce : faites défiler pour mettre la visite en pause · Échap pour quitter
        </p>
      </div>
    </div>
  );
}
