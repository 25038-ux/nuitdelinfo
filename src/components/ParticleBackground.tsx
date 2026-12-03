import { useEffect, useRef } from 'react';
import { ParticleScene } from '../three/particleScene';
import { isReducedMotion, subscribeReducedMotion } from '../lib/motion';

/**
 * Full-viewport WebGL backdrop. Exposes the scene instance through a ref
 * callback so the App can feed it scroll progress.
 */
export function ParticleBackground({
  onScene,
}: {
  onScene: (scene: ParticleScene | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let scene: ParticleScene | null = null;
    try {
      scene = new ParticleScene(canvas, { reducedMotion: isReducedMotion() });
    } catch {
      // WebGL unavailable — the CSS aurora fallback remains visible
      onScene(null);
      return;
    }
    onScene(scene);

    const onResize = () => scene?.resize();
    const onPointer = (e: PointerEvent) => {
      scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    const unsubscribe = subscribeReducedMotion((reduced) => scene?.setReducedMotion(reduced));

    return () => {
      unsubscribe();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      onScene(null);
      scene?.dispose();
      scene = null;
    };
  }, [onScene]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
      <div className="aurora-veil absolute inset-0" />
      <canvas ref={canvasRef} className="h-full w-full" />
      {/* vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(2, 10, 8, 0.75) 100%)',
        }}
      />
    </div>
  );
}
