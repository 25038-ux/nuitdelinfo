import { useEffect, useRef } from 'react';
import { isReducedMotion, subscribeReducedMotion } from '../lib/motion';

/**
 * InkDust — black dust motes drifting in daylight.
 * The site's only particle effect, used with restraint (the Grand Hall).
 * A single 2D canvas, ~110 points, no per-frame allocation.
 */
export function InkDust({ density = 110, className = '' }: { density?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let reduced = isReducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const motes = Array.from({ length: density }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.7,
      vx: (Math.random() - 0.5) * 0.00012,
      vy: -0.00006 - Math.random() * 0.00016,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.05 + Math.random() * 0.14,
    }));

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        const sway = Math.sin(t * 0.00035 + m.phase) * 0.012;
        const x = (((m.x + sway) % 1) + 1) % 1;
        const y = ((m.y % 1) + 1) % 1;
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = '#101a2c';
        ctx.beginPath();
        ctx.arc(x * w, y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const step = (t: number) => {
      if (reduced) return;
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
      }
      draw(t);
      raf = requestAnimationFrame(step);
    };

    const handleResize = () => {
      resize();
      // Resizing clears a canvas: restore the still frame without starting motion.
      if (reduced) draw(0);
    };

    const applyMotion = (nextReduced: boolean) => {
      reduced = nextReduced;
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduced) draw(0);
      else raf = requestAnimationFrame(step);
    };

    resize();
    const unsubscribe = subscribeReducedMotion(applyMotion);
    window.addEventListener('resize', handleResize);
    applyMotion(reduced);

    return () => {
      reduced = true;
      unsubscribe();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
    };
  }, [density]);

  return <canvas ref={canvasRef} className={`pointer-events-none h-full w-full ${className}`} aria-hidden="true" />;
}
