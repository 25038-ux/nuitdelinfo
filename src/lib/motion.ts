/**
 * Tiny motion-preference store: respects the OS setting and lets the
 * visitor force reduced motion from the header. Persisted locally.
 */

type Listener = (reduced: boolean) => void;

const STORAGE_KEY = 'musee-reduced-motion';
const media = window.matchMedia('(prefers-reduced-motion: reduce)');

let forced: boolean | null = null;
try {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === '1') forced = true;
  if (raw === '0') forced = false;
} catch {
  forced = null;
}

const listeners = new Set<Listener>();

export function isReducedMotion(): boolean {
  return forced ?? media.matches;
}

export function isForced(): boolean | null {
  return forced;
}

export function setForcedReducedMotion(value: boolean | null) {
  forced = value;
  try {
    if (value === null) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, value ? '1' : '0');
  } catch {
    /* storage unavailable — keep in-memory value */
  }
  emit();
}

function emit() {
  const value = isReducedMotion();
  listeners.forEach((l) => l(value));
}

media.addEventListener('change', emit);

export function subscribeReducedMotion(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
