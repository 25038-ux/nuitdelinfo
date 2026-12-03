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
      className="fixed inset-0 z-[60] overflow-hidden bg-[#f3eee1]"
      role="dialog"
      aria-modal="true"
      aria-label="Entrée du musée"
    >
      {webglOk ? (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      ) : (
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,#f3eee1_0%,#e9e0c8_60%,#ddcfae_100%)]"
          aria-hidden="true"
        />
      )}

      <div
        className="pointer-events-none absolute inset-0 bg-[#fdfbf5] transition-opacity duration-150"
        style={{ opacity: fade }}
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={finish}
        className="absolute right-5 top-5 z-10 rounded-full border border-[#8b7950]/40 bg-[#faf7ef]/85 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3f513f] backdrop-blur-sm transition-colors hover:bg-white md:right-8 md:top-7"
      >
        Passer l’introduction
      </button>

      <div
        className={`absolute inset-0 flex flex-col items-center justify-between px-5 pb-10 pt-24 text-center transition-all duration-700 ${
          opening ? 'pointer-events-none -translate-y-6 opacity-0' : 'opacity-100'
        }`}
      >
        <p className="max-w-[70vw] text-[11px] uppercase tracking-[0.28em] text-[#6d6248] sm:max-w-none sm:text-[12px] sm:tracking-[0.42em]">
          Nuit de l’Info 2026 · vous êtes le chercheur
        </p>

        <div>
          <h1
            id="entrance-title"
            className="font-display mx-auto max-w-4xl text-balance text-[11vw] font-medium leading-[1.02] tracking-tight text-[#1c2b23] sm:text-[8vw] lg:text-[5.6rem]"
          >
            Poussez les portes du <em className="text-brass">musée</em>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-balance text-base leading-relaxed text-[#5d5540] md:text-lg">
            De retour de 2046, vos souvenirs s’effacent déjà. Ils sont conservés
            ici — quarante ans de réussites humaines, {MUSEUM_SPAN}.
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={enter}
            className="group flex items-center gap-3 rounded-full bg-[#1d4a38] px-8 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-[#f6efdd] shadow-[0_18px_44px_rgba(29,74,56,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#245a44]"
          >
            <DoorOpen className="size-5 transition-transform duration-500 group-hover:-rotate-12" aria-hidden="true" />
            Ouvrir les portes
          </button>
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#6d6248] sm:text-[12px] sm:tracking-[0.24em]">
            <MousePointerClick className="size-3.5" aria-hidden="true" />
            ou faites défiler pour entrer
          </p>
        </div>
      </div>
    </section>
  );
}
