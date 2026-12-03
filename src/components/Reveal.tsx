import { useEffect, useRef, useState, type ReactNode } from 'react';
import { isReducedMotion, subscribeReducedMotion } from '../lib/motion';

/**
 * Scroll-into-view reveal wrapper (IntersectionObserver, no scroll hijack).
 * In reduced-motion mode everything is simply visible.
 */
export function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'section' | 'figure' | 'li' | 'span';
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(isReducedMotion);

  useEffect(
    () => subscribeReducedMotion((reduced) => {
      // Keep revealed content visible if animations are later re-enabled.
      if (reduced) setVisible(true);
    }),
    [],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  const style = {
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(28px)',
    transition: 'opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1), transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
    // The longhand must follow the shorthand or its delay would be reset.
    transitionDelay: `${delay}ms`,
  } as const;

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className} style={style}>
      {children}
    </Tag>
  );
}
