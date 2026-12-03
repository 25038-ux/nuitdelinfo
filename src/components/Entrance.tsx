import { useCallback, useEffect, useRef, useState } from 'react';
import { DoorOpen, MousePointerClick } from 'lucide-react';
import type { DoorScene } from '../three/doorScene';
import { isReducedMotion, subscribeReducedMotion } from '../lib/motion';
import { MUSEUM_SPAN } from '../data/museum';

/** Une porte de musée franchissable au clic, au clavier ou au défilement. */
export function Entrance({ onEntered }: { onEntered: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<DoorScene | null>(null);
  const enteredRef = useRef(false);
  const [webglOk, setWebglOk] = useState(true);
  const [opening, setOpening] = useState(false);
  const [fade, setFade] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let teardown: (() => void) | undefined;

    const mountScene = async () => {
      try {
        const { DoorScene } = await import('../three/doorScene');
        if (disposed) return;

        const scene = new DoorScene(canvas, { reducedMotion: isReducedMotion() });
        sceneRef.current = scene;
        const onResize = () => scene.resize();
        const onPointer = (event: PointerEvent) => {
          scene.setPointer(
            (event.clientX / window.innerWidth) * 2 - 1,
            (event.clientY / window.innerHeight) * 2 - 1,
          );
        };
        window.addEventListener('resize', onResize);
        window.addEventListener('pointermove', onPointer, { passive: true });
        const unsubscribe = subscribeReducedMotion((reduced) => scene.setReducedMotion(reduced));

        teardown = () => {
          unsubscribe();
          window.removeEventListener('resize', onResize);
          window.removeEventListener('pointermove', onPointer);
          scene.dispose();
          sceneRef.current = null;
        };
      } catch {
        // Le contenu et les deux actions restent utilisables sans WebGL.
        if (!disposed) setWebglOk(false);
      }
    };

    void mountScene();
    return () => {
      disposed = true;
      teardown?.();
    };
  }, []);

  const finish = useCallback(() => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    onEntered();
  }, [onEntered]);

  const enter = useCallback(() => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    setOpening(true);
    const scene = sceneRef.current;
    if (!scene) {
      onEntered();
      return;
    }
    scene.open((value) => setFade(1 - value), onEntered);
  }, [onEntered]);

  // Le défilement est un raccourci, jamais l'unique moyen de franchir la porte.
  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY > 4) enter();
    };
    let touchY: number | null = null;
    const onTouchStart = (event: TouchEvent) => {
      touchY = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (touchY !== null && touchY - (event.touches[0]?.clientY ?? touchY) > 24) enter();
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [enter]);

  return (
    <section
      className="fixed inset-0 z-[60] overflow-hidden bg-[#eff3f8]"
      role="dialog"
      aria-modal="true"
      aria-label="Entrée du musée"
    >
      {webglOk ? (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      ) : (
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,#eff3f8_0%,#dfe6ef_60%,#ccd6e4_100%)]"
          aria-hidden="true"
        />
      )}

      <div
        className="pointer-events-none absolute inset-0 bg-[#f7fafd] transition-opacity duration-150"
        style={{ opacity: fade }}
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={finish}
        className="absolute right-5 top-5 z-10 rounded-full border border-[hsl(var(--border))] bg-white/85 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[hsl(var(--blue-deep))] backdrop-blur-sm transition-colors hover:bg-white md:right-8 md:top-7"
      >
        Passer l’introduction
      </button>

      <div
        className={`absolute inset-0 flex flex-col items-center px-5 pb-9 pt-[7vh] text-center transition-all duration-700 ${
          opening ? 'pointer-events-none -translate-y-6 opacity-0' : 'opacity-100'
        }`}
      >
        {/* headline lives on the plaster, clear of the blue doors */}
        <p className="max-w-[70vw] text-[11px] uppercase tracking-[0.28em] text-[hsl(var(--muted))] sm:max-w-none sm:text-[12px] sm:tracking-[0.42em]">
          Nuit de l’Info 2026 · vous êtes le chercheur
        </p>
        <h1
          id="entrance-title"
          className="font-display mx-auto mt-4 max-w-4xl text-balance text-[9vw] font-medium leading-[1.02] tracking-tight text-[hsl(var(--ink))] sm:text-[6.5vw] lg:text-[4.4rem]"
        >
          Poussez les portes du <em className="font-serif text-accent">musée</em>
        </h1>

        <div className="mt-auto flex flex-col items-center gap-4">
          <p className="mx-auto max-w-xl text-balance text-[15px] leading-relaxed text-[hsl(var(--body))] md:text-base">
            De retour de 2046, vos souvenirs s’effacent déjà. Ils sont conservés
            ici — quarante ans de réussites humaines, {MUSEUM_SPAN}.
          </p>
          <button
            type="button"
            onClick={enter}
            className="group flex items-center gap-3 rounded-full bg-[hsl(var(--blue))] px-8 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-[#f0f5ff] shadow-[0_18px_44px_-14px_hsl(var(--blue)/0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[hsl(var(--blue-hover))]"
          >
            <DoorOpen className="size-5 transition-transform duration-500 group-hover:-rotate-12" aria-hidden="true" />
            Ouvrir les portes
          </button>
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[hsl(var(--muted))] sm:text-[12px] sm:tracking-[0.24em]">
            <MousePointerClick className="size-3.5" aria-hidden="true" />
            ou faites défiler pour entrer
          </p>
        </div>
      </div>
    </section>
  );
}
