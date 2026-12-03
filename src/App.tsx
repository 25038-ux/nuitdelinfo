import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ParticleBackground } from './components/ParticleBackground';
import { SiteHeader } from './components/SiteHeader';
import { Hero } from './components/Hero';
import { Prologue } from './components/Prologue';
import { TimelineSection } from './components/TimelineSection';
import { RoomsSection } from './components/RoomsSection';
import { CuriositiesSection } from './components/CuriositiesSection';
import { Epilogue, SiteFooter } from './components/Epilogue';
import { GuidedTour } from './components/GuidedTour';
import { startSmoothScroll } from './lib/scroll';
import type { ParticleScene } from './three/particleScene';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const sceneRef = useRef<ParticleScene | null>(null);
  const [progress, setProgress] = useState(0);
  const [tourActive, setTourActive] = useState(false);
  const rafPending = useRef(false);

  const handleScene = useCallback((scene: ParticleScene | null) => {
    sceneRef.current = scene;
  }, []);

  useEffect(() => {
    startSmoothScroll();

    // Anchor each museum section to its particle formation
    const SECTION_IDS = ['#hero', '#prologue', '#frise', '#salles', '#collections', '#epilogue'];
    const measureAnchors = () => {
      const ys = SECTION_IDS.map((id) => {
        const el = document.querySelector(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });
      sceneRef.current?.setAnchors(ys);
    };
    ScrollTrigger.addEventListener('refresh', measureAnchors);

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        sceneRef.current?.setScrollY(self.scroll());
        if (!rafPending.current) {
          rafPending.current = true;
          requestAnimationFrame(() => {
            setProgress(self.progress);
            rafPending.current = false;
          });
        }
      },
    });

    // Let fonts/layout settle before measuring pins
    const refresh = window.setTimeout(() => {
      ScrollTrigger.refresh();
      measureAnchors();
    }, 400);

    return () => {
      ScrollTrigger.removeEventListener('refresh', measureAnchors);
      trigger.kill();
      window.clearTimeout(refresh);
    };
  }, []);

  const startTour = useCallback(() => setTourActive(true), []);
  const closeTour = useCallback(() => setTourActive(false), []);

  return (
    <div className="grain relative min-h-svh">
      <a
        href="#frise"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-emerald-300 focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-emerald-950"
      >
        Aller directement à la frise
      </a>

      <ParticleBackground onScene={handleScene} />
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
    </div>
  );
}
