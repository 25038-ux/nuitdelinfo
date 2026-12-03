import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Entrance } from './components/Entrance';
import { MuseumExperience } from './components/MuseumExperience';
import { SiteHeader } from './components/SiteHeader';
import { Hero } from './components/Hero';
import { Prologue } from './components/Prologue';
import { TimelineSection } from './components/TimelineSection';
import { RoomsSection } from './components/RoomsSection';
import { CuriositiesSection } from './components/CuriositiesSection';
import { Epilogue, SiteFooter } from './components/Epilogue';
import { GuidedTour } from './components/GuidedTour';
import { startSmoothScroll, stopSmoothScroll } from './lib/scroll';
import { isReducedMotion, subscribeReducedMotion } from './lib/motion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Two ways through the same museum:
 * — the visit: a continuous 3D walk behind the researcher (default);
 * — the classic site: the full editorial page, for reduced motion and
 *   any browser where WebGL is unavailable.
 */
export default function App() {
  const [entered, setEntered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(isReducedMotion());
  const [webglFailed, setWebglFailed] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tourActive, setTourActive] = useState(false);
  const rafPending = useRef(false);

  const classic = reducedMotion || webglFailed;
  const showMuseum = entered || classic;

  useEffect(() => subscribeReducedMotion(setReducedMotion), []);

  // Le contenu doit rester défilable lorsque l'introduction est ignorée.
  useEffect(() => {
    document.body.style.overflow = showMuseum ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [showMuseum]);

  // Smooth scrolling + reading progress for the classic site
  // (the 3D visit owns its own scroll wiring).
  useEffect(() => {
    if (!showMuseum || !classic) return;
    if (reducedMotion) stopSmoothScroll();
    else startSmoothScroll();

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (!rafPending.current) {
          rafPending.current = true;
          requestAnimationFrame(() => {
            setProgress(self.progress);
            rafPending.current = false;
          });
        }
      },
    });

    window.scrollTo(0, 0);
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400);

    return () => {
      stopSmoothScroll();
      trigger.kill();
      window.clearTimeout(refresh);
    };
  }, [showMuseum, classic, reducedMotion]);

  const handleEntered = useCallback(() => {
    setEntered(true);
  }, []);

  const startTour = useCallback(() => setTourActive(true), []);
  const closeTour = useCallback(() => setTourActive(false), []);
  const handleWebglFail = useCallback(() => setWebglFailed(true), []);

  return (
    <div className="relative min-h-svh">
      <a
        href={classic ? '#frise' : '#epilogue'}
        onClick={handleEntered}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-[hsl(var(--blue))] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#f0f5ff]"
      >
        Aller directement au musée
      </a>

      {!showMuseum && <Entrance onEntered={handleEntered} />}

      {showMuseum &&
        (classic ? (
          <>
            <SiteHeader progress={progress} onStartTour={startTour} />
            <main>
              <Hero onStartTour={startTour} />
              <Prologue />
              <TimelineSection />
              <RoomsSection />
              <CuriositiesSection />
              <Epilogue onStartTour={startTour} />
            </main>
            <SiteFooter />
            <GuidedTour active={tourActive} onClose={closeTour} />
          </>
        ) : (
          <MuseumExperience onFail={handleWebglFail} />
        ))}
    </div>
  );
}
