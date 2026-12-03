import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Entrance } from './components/Entrance';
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

export default function App() {
  const [entered, setEntered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(isReducedMotion());
  const [progress, setProgress] = useState(0);
  const [tourActive, setTourActive] = useState(false);
  const rafPending = useRef(false);
  const showMuseum = entered || reducedMotion;

  useEffect(() => subscribeReducedMotion(setReducedMotion), []);

  // Le contenu doit rester défilable lorsque l'introduction est ignorée.
  useEffect(() => {
    document.body.style.overflow = showMuseum ? '' : 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [showMuseum]);

  useEffect(() => {
    if (!showMuseum) return;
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
  }, [showMuseum, reducedMotion]);

  const handleEntered = useCallback(() => {
    setEntered(true);
  }, []);

  const startTour = useCallback(() => setTourActive(true), []);
  const closeTour = useCallback(() => setTourActive(false), []);

  return (
    <div className="relative min-h-svh">
      <a
        href="#frise"
        onClick={handleEntered}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-[hsl(var(--green))] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#f6efdd]"
      >
        Aller directement à la Grande Galerie
      </a>

      {!showMuseum && <Entrance onEntered={handleEntered} />}

      {showMuseum && (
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
      )}
    </div>
  );
}
