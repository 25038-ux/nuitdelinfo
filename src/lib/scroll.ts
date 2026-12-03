import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isReducedMotion } from './motion';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let ticker: ((time: number) => void) | null = null;

/** Stop both the GSAP callback and Lenis listeners. Safe to call repeatedly. */
export function stopSmoothScroll() {
  if (ticker) gsap.ticker.remove(ticker);
  ticker = null;
  lenis?.destroy();
  lenis = null;
}

/** Start Lenis smooth scrolling, synced to GSAP's clock. No-op in reduced motion. */
export function startSmoothScroll(): Lenis | null {
  if (isReducedMotion()) {
    stopSmoothScroll();
    return null;
  }
  if (lenis) return lenis;

  lenis = new Lenis({
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  ticker = (time) => lenis?.raf(time * 1000);
  gsap.ticker.add(ticker);
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function getLenis(): Lenis | null {
  return lenis;
}

/** Scroll to a selector smoothly, with or without Lenis. */
export function scrollToTarget(target: string, duration = 2) {
  const el = document.querySelector(target);
  if (!el) return;

  const reduced = isReducedMotion();
  if (reduced) stopSmoothScroll();
  if (lenis && !reduced) {
    lenis.scrollTo(el as HTMLElement, { duration, easing: (t: number) => 1 - Math.pow(1 - t, 3) });
  } else {
    (el as HTMLElement).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
}
