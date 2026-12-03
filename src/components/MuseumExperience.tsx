import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, DoorOpen, Pause, Play, Zap, ZapOff } from 'lucide-react';
import { MuseumScene } from '../three/museumScene';
import { isReducedMotion, setForcedReducedMotion, subscribeReducedMotion } from '../lib/motion';
import { MUSEUM_SPAN } from '../data/museum';
import { Reveal } from './Reveal';

gsap.registerPlugin(ScrollTrigger);

/* ------------------------------------------------------------------ */
/* Overlay building blocks — typography over the living scene          */
/* ------------------------------------------------------------------ */

function WingTitle({ index, name, span, ember = false }: { index: string; name: string; span: string; ember?: boolean }) {
  return (
    <Reveal>
      <div
        className="rounded-[2.5rem] px-10 py-10 text-center"
        style={{ background: 'radial-gradient(62% 68% at 50% 50%, rgba(246, 249, 252, 0.9), rgba(246, 249, 252, 0.5) 64%, transparent)' }}
      >
        <p className={`text-[12px] uppercase tracking-[0.42em] ${ember ? 'text-[hsl(var(--ember-deep))]' : 'text-[hsl(var(--blue-deep))]'}`}>
          {span}
        </p>
        <h2 className="font-display mt-3 text-4xl font-medium tracking-tight text-[hsl(var(--ink))] md:text-6xl">
          <span className="font-serif mr-3 text-[hsl(var(--blue-deep))]">{index}</span>
          {name}
        </h2>
        {ember && (
          <p className="mt-4 flex items-center justify-center gap-2 text-[12px] font-semibold uppercase tracking-[0.3em] text-[hsl(var(--ember-deep))]">
            <span className="size-1.5 rounded-full bg-[hsl(var(--ember))]" aria-hidden="true" />
            Vous êtes ici
          </p>
        )}
      </div>
    </Reveal>
  );
}

function ExhibitCard({ side, year, tag, title, text, ember = false }: {
  side: 'left' | 'right' | 'center';
  year: string;
  tag: string;
  title: string;
  text: string;
  ember?: boolean;
}) {
  const align =
    side === 'left'
      ? 'items-start text-left md:pl-[7vw]'
      : side === 'right'
        ? 'items-end text-right md:pr-[7vw]'
        : 'items-center text-center';
  return (
    <Reveal>
      <div className={`flex ${align}`}>
        <div className="frame-mat max-w-md p-6 md:p-7">
          <p className="flex items-baseline gap-3" style={side === 'right' ? { justifyContent: 'flex-end' } : undefined}>
            <span className={`font-serif text-3xl leading-none ${ember ? 'text-[hsl(var(--ember-deep))]' : 'text-[hsl(var(--blue-deep))]'}`}>
              {year}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[hsl(var(--muted))]">{tag}</span>
          </p>
          <h3 className="font-display mt-3 text-[1.4rem] font-medium leading-snug text-[hsl(var(--ink))]">{title}</h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[hsl(var(--muted))]">{text}</p>
        </div>
      </div>
    </Reveal>
  );
}

function Screen({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="relative flex min-h-svh flex-col items-center justify-center px-5 py-24">
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The museum itself — one canvas, one rail, one researcher            */
/* ------------------------------------------------------------------ */

export function MuseumExperience({ onFail }: { onFail: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<MuseumScene | null>(null);
  const tourTween = useRef<gsap.core.Tween | null>(null);
  const [progress, setProgress] = useState(0);
  const [touring, setTouring] = useState(false);
  const [reduced, setReduced] = useState(isReducedMotion());
  const progressFrame = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let scene: MuseumScene | null = null;

    try {
      // The constructor creates the WebGL context; failure keeps the classic site usable.
      scene = new MuseumScene(canvas, { reducedMotion: isReducedMotion() });
      sceneRef.current = scene;
    } catch {
      onFail();
      return;
    }

    const onResize = () => scene?.resize();
    const onPointer = (e: PointerEvent) => {
      scene?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        scene?.setProgress(self.progress);
        if (progressFrame.current === null) {
          progressFrame.current = requestAnimationFrame(() => {
            setProgress(self.progress);
            progressFrame.current = null;
          });
        }
      },
    });
    window.scrollTo(0, 0);
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400);

    return () => {
      window.clearTimeout(refresh);
      if (progressFrame.current !== null) cancelAnimationFrame(progressFrame.current);
      progressFrame.current = null;
      trigger.kill();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      tourTween.current?.kill();
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [onFail]);

  // the guided visit — one slow, unbroken travelling through the museum
  const stopTour = useCallback(() => {
    tourTween.current?.kill();
    tourTween.current = null;
    setTouring(false);
  }, []);

  useEffect(
    () => subscribeReducedMotion((nextReduced) => {
      setReduced(nextReduced);
      sceneRef.current?.setReducedMotion(nextReduced);
      if (nextReduced) stopTour();
    }),
    [stopTour],
  );

  const toggleTour = useCallback(() => {
    if (tourTween.current) {
      stopTour();
      return;
    }
    setTouring(true);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const proxy = { y: window.scrollY };
    tourTween.current = gsap.to(proxy, {
      y: max,
      duration: Math.max(24, (max - window.scrollY) / 320),
      ease: 'none',
      onUpdate: () => window.scrollTo(0, proxy.y),
      onComplete: stopTour,
    });
  }, [stopTour]);

  useEffect(() => {
    const cancel = () => stopTour();
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchmove', cancel, { passive: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stopTour();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchmove', cancel);
      window.removeEventListener('keydown', onKey);
    };
  }, [stopTour]);

  return (
    <div className="relative">
      {/* the living museum — fixed behind the editorial overlay */}
      <div className="fixed inset-0 z-0">
        <canvas ref={canvasRef} className="h-full w-full" aria-label="Musée en trois dimensions — le chercheur guide la visite" role="img" />
      </div>

      {/* slim header */}
      <header className="fixed inset-x-0 top-0 z-20 border-b border-[hsl(var(--border)/0.6)] bg-[#f5f8fb]/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-2.5 md:px-8">
          <div className="flex items-center gap-3">
            <span className="font-serif grid size-8 place-items-center rounded-[3px] bg-[hsl(var(--blue-ink))] text-lg leading-none text-[#eef3fb]">
              M
            </span>
            <span className="font-display text-[14px] font-semibold tracking-wide text-[hsl(var(--ink))]">
              Musée des Réussites <span className="hidden text-[11px] font-normal uppercase tracking-[0.26em] text-[hsl(var(--muted))] sm:inline">· 2006—2046</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTour}
              className="flex items-center gap-2 rounded-full bg-[hsl(var(--blue))] px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#f0f5ff] transition-colors hover:bg-[hsl(var(--blue-hover))]"
            >
              {touring ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
              <span className="hidden sm:inline">{touring ? 'Pause' : 'Visite guidée'}</span>
              <span className="sm:hidden">{touring ? 'Pause' : 'Visite'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              aria-label="Revoir les portes"
              className="flex items-center gap-2 rounded-full border border-[hsl(var(--border))] px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--blue-deep))] transition-colors hover:border-[hsl(var(--blue-deep)/0.5)]"
            >
              <DoorOpen className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Revoir les portes</span>
            </button>
            <button
              type="button"
              onClick={() => setForcedReducedMotion(!reduced)}
              aria-pressed={reduced}
              title={reduced ? 'Réactiver les animations' : 'Réduire les animations'}
              className="grid size-9 place-items-center rounded-full border border-[hsl(var(--border))] text-[hsl(var(--muted))] transition-colors hover:border-[hsl(var(--blue-deep)/0.5)] hover:text-[hsl(var(--blue-deep))]"
            >
              {reduced ? <ZapOff className="size-4" aria-hidden="true" /> : <Zap className="size-4" aria-hidden="true" />}
              <span className="sr-only">{reduced ? 'Réactiver les animations' : 'Réduire les animations'}</span>
            </button>
          </div>
        </div>
        <div className="h-px bg-[hsl(var(--border))]" aria-hidden="true">
          <div className="h-full bg-[hsl(var(--blue))] transition-[width] duration-150" style={{ width: `${Math.round(progress * 1000) / 10}%` }} />
        </div>
      </header>

      {/* the editorial overlay — the visit as a film you scroll */}
      <main className="pointer-events-none relative z-10 [&_button]:pointer-events-auto [&_a]:pointer-events-auto">
        <Screen id="hall">
          <Reveal>
            <div
              className="rounded-[3rem] px-8 py-12 text-center md:px-16"
              style={{ background: 'radial-gradient(60% 65% at 50% 50%, rgba(246, 249, 252, 0.92), rgba(246, 249, 252, 0.55) 62%, transparent)' }}
            >
              <p className="mb-5 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--blue-deep))]">
                Nuit de l’Info 2026 · 20ᵉ édition
              </p>
              <h1 className="font-display mx-auto max-w-5xl text-balance text-[11vw] font-medium leading-[1.02] tracking-tight text-[hsl(var(--ink))] sm:text-[8vw] lg:text-[5.2rem]">
                Le Musée des <em className="font-serif text-accent">Réussites</em> de l’Humanité
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-balance text-base leading-relaxed text-[hsl(var(--body))] md:text-lg">
                Trois ailes, seize réussites, un chercheur pour vous guider — {MUSEUM_SPAN}.
              </p>
              <p className="mt-10 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.3em] text-[hsl(var(--muted))]" aria-hidden="true">
                <ArrowDown className="size-4 animate-scroll-hint" />
                Faites défiler — il vous attend dans le hall
              </p>
            </div>
          </Reveal>
        </Screen>

        <Screen>
          <WingTitle index="I" name="Aile des Souvenirs" span="2006 — 2025" />
        </Screen>

        <Screen>
          <ExhibitCard side="left" year="2008" tag="Science" title="Le plus grand microscope du monde"
            text="L’anneau du LHC, 27 kilomètres sous la frontière franco-suisse. Des milliers de scientifiques de 100 nationalités y ont chassé ensemble le boson de Higgs." />
        </Screen>

        <Screen>
          <ExhibitCard side="right" year="2012" tag="Biologie" title="Les ciseaux du vivant"
            text="CRISPR-Cas9, publié par Emmanuelle Charpentier et Jennifer Doudna. Modifier l’ADN devient aussi simple qu’éditer un texte — et tout aussi vertigineux." />
        </Screen>

        <Screen>
          <ExhibitCard side="left" year="2020" tag="Santé" title="Un vaccin en onze mois"
            text="La fiole ARN messager, conçue en quelques jours sur ordinateur. La science ouverte bat son record de vitesse — et sauve des millions de vies." />
        </Screen>

        <Screen>
          <ExhibitCard side="right" year="2021" tag="Exploration" title="L’œil de Webb s’ouvre"
            text="Six miroirs d’or déployés à 1,5 million de kilomètres. Le télescope James-Webb contemple les premières lueurs de l’Univers." />
        </Screen>

        <Screen>
          <WingTitle index="II" name="Rotonde du Présent" span="2026" ember />
        </Screen>

        <Screen>
          <ExhibitCard side="center" year="2026" tag="Présent" title="Le terminal de la Nuit" ember
            text="Une nuit, une génération de Nuitudiants, et tout ce qui suit à écrire. La machine est encore chaude — tout bascule dans cette rotonde." />
        </Screen>

        <Screen>
          <WingTitle index="III" name="Aile des Horizons" span="2026 — 2046" />
        </Screen>

        <Screen>
          <ExhibitCard side="left" year="2032" tag="Énergie" title="Première centrale à fusion"
            text="L’étoile en bouteille, raccordée au réseau. Une énergie propre, dense et quasi inépuisable entre dans le quotidien de sa première ville." />
        </Screen>

        <Screen>
          <ExhibitCard side="right" year="2034" tag="Vivant" title="Les coraux repeuplent les mers"
            text="Des récifs imprimés en 3D et des coraux thermorésistants recolonisent les mers chaudes. Le bleu redevient une couleur d’avenir." />
        </Screen>

        <Screen>
          <ExhibitCard side="left" year="2036" tag="Exploration" title="Premier village lunaire"
            text="Une station internationale sous dôme, des équipages en rotation permanente. La Terre a désormais un balcon sur elle-même." />
        </Screen>

        <Screen>
          <ExhibitCard side="right" year="2041" tag="Climat" title="Cent villes éponges"
            text="Cent métropoles végétalisées absorbent les pluies extrêmes. La nature n’est plus décor : c’est l’infrastructure. Et en 2046, ce musée existe." />
        </Screen>

        <Screen id="epilogue">
          <Reveal>
            <div
              className="rounded-[3rem] px-8 py-12 text-center md:px-16"
              style={{ background: 'radial-gradient(60% 65% at 50% 50%, rgba(246, 249, 252, 0.88), rgba(246, 249, 252, 0.45) 64%, transparent)' }}
            >
              <p className="mb-6 text-[12px] uppercase tracking-[0.42em] text-[hsl(var(--blue-deep))]">
                Le dernier mot · le premier geste
              </p>
              <h2 className="font-display mx-auto max-w-4xl text-balance text-[10vw] font-medium leading-[1.02] tracking-tight text-[hsl(var(--ink))] sm:text-[7vw] lg:text-[4.8rem]">
                L’avenir ne se visite pas. <em className="font-serif text-[hsl(var(--ember-deep))]">Il se construit.</em>
              </h2>
              <p className="mx-auto mt-8 max-w-xl text-balance text-base leading-relaxed text-[hsl(var(--body))]">
                Chaque salle, chaque vitrine attend d’être inventée — par des savants un peu
                fous, des collectifs passionnés, et peut-être par vous, cette nuit.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="rounded-full bg-[hsl(var(--blue))] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[#f0f5ff] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[hsl(var(--blue-hover))]"
                >
                  Refaire la visite
                </button>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="rounded-full border border-[hsl(var(--blue-deep)/0.45)] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-[hsl(var(--blue-deep))] transition-colors hover:border-[hsl(var(--blue-deep))]"
                >
                  Revoir les portes
                </button>
              </div>
              <p className="mt-14 text-[11px] uppercase tracking-[0.3em] text-[hsl(var(--muted))]">
                Musée des Réussites de l’Humanité · Nuit de l’Info 2026
              </p>
            </div>
          </Reveal>
        </Screen>
      </main>
    </div>
  );
}
