"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JOURNEY } from "../data/site";
import { MESSAGES } from "../data/messages";
import { padNumber } from "../lib/format";
import { useLanguage } from "./LanguageProvider";
import ProjectJourney from "./ProjectJourney";
import type { VillaScene } from "./build/villaScene";

const LAST = JOURNEY.length - 1;
/** Scroll distance per stage, as a fraction of the viewport height. */
const SCROLL_PER_STAGE = 0.3;

/**
 * Scroll-driven construction story: the section pins, a procedural three.js
 * villa assembles itself stage by stage while the matching real site photo
 * flips in beside it. Reduced-motion visitors get the regular carousel.
 */
export default function BuildStory() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].build;
  const [reducedMotion, setReducedMotion] = useState(false);
  const [active, setActive] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    gsap.registerPlugin(ScrollTrigger);
    let scene: VillaScene | null = null;
    let disposed = false;
    let progressStage = 0;

    const ctx = gsap.context(() => {
      triggerRef.current = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${window.innerHeight * SCROLL_PER_STAGE * LAST}`,
        pin: true,
        anticipatePin: 1,
        refreshPriority: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progressStage = self.progress * LAST;
          scene?.setProgress(progressStage);
          if (barRef.current) barRef.current.style.transform = `scaleY(${self.progress})`;
          const index = Math.round(progressStage);
          if (index !== activeRef.current) {
            activeRef.current = index;
            setActive(index);
          }
        },
      });
    }, section);

    // three.js (~130 kB gzip) never competes with the first paint, and its heavy setup
    // never lands in the middle of a scroll:
    //  1. after the page has loaded, while the browser is idle (the visitor is reading
    //     the hero), the module is fetched, then the scene is built in a second idle slot;
    //  2. if the visitor reaches this section before that happened, it is built right away.
    type Idle = Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleWindow = window as Idle;
    const idleIds: number[] = [];
    const onIdle = (cb: () => void, timeout: number) => {
      idleIds.push(idleWindow.requestIdleCallback ? idleWindow.requestIdleCallback(cb, { timeout }) : window.setTimeout(cb, timeout / 2));
    };

    const ensureScene = (createVillaScene: typeof import("./build/villaScene").createVillaScene) => {
      if (disposed || scene) return;
      scene = createVillaScene(canvas);
      scene.setProgress(progressStage);
      setSceneReady(true);
      visibility.observe(section);
    };
    const warmUp = () => {
      import("./build/villaScene").then(({ createVillaScene }) => onIdle(() => ensureScene(createVillaScene), 3000));
    };
    const scheduleWarmUp = () => onIdle(warmUp, 4000);
    if (document.readyState === "complete") scheduleWarmUp();
    else window.addEventListener("load", scheduleWarmUp, { once: true });

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        loader.disconnect();
        import("./build/villaScene").then(({ createVillaScene }) => ensureScene(createVillaScene));
      },
      { rootMargin: "0px" },
    );
    loader.observe(section);

    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) scene?.start();
      else scene?.stop();
    });

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      scene?.setPointer(((event.clientX - rect.left) / rect.width) * 2 - 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onResize = () => scene?.resize();
    section.addEventListener("pointermove", onPointer);
    window.addEventListener("resize", onResize);
    ScrollTrigger.refresh();

    return () => {
      disposed = true;
      loader.disconnect();
      visibility.disconnect();
      window.removeEventListener("load", scheduleWarmUp);
      idleIds.forEach((id) => (idleWindow.cancelIdleCallback ? idleWindow.cancelIdleCallback(id) : window.clearTimeout(id)));
      section.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      ctx.revert();
      triggerRef.current = null;
      scene?.dispose();
    };
  }, [reducedMotion]);

  // 3D card flip between real site photos.
  const previous = useRef(0);
  useEffect(() => {
    const from = previous.current;
    previous.current = active;
    if (from === active) return;
    const direction = active > from ? 1 : -1;
    const outgoing = cardsRef.current[from];
    const incoming = cardsRef.current[active];
    if (outgoing) gsap.to(outgoing, { rotationY: -55 * direction, z: -160, autoAlpha: 0, duration: 0.55, ease: "power2.in", overwrite: true });
    if (incoming) {
      gsap.fromTo(
        incoming,
        { rotationY: 55 * direction, z: -160, autoAlpha: 0 },
        { rotationY: 0, z: 0, autoAlpha: 1, duration: 0.75, ease: "power3.out", delay: 0.12, overwrite: true },
      );
    }
  }, [active]);

  const jumpTo = (index: number) => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * (index / LAST) + 2, behavior: "smooth" });
  };

  if (reducedMotion) {
    return (
      <section className="bg-sand/70 px-[4.5vw] pb-20 dark:bg-ink-deep max-[800px]:px-5" id="chantier">
        <div className="mx-auto max-w-[1500px]">
          <ProjectJourney />
        </div>
      </section>
    );
  }

  const step = JOURNEY[active];

  return (
    <section
      ref={sectionRef}
      id="chantier"
      className="blueprint relative h-[100svh] min-h-[620px] overflow-hidden bg-ink-deep text-paper"
      aria-label={`${copy.titleFirst} ${copy.titleSecond}`}
    >
      <div className="relative mx-auto grid h-full max-w-[1600px] grid-cols-[1.35fr_1fr] max-[1023px]:grid-cols-1 max-[1023px]:grid-rows-[1fr_auto]">
        {/* 3D stage */}
        <div className="relative min-h-0">
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label={copy.modelLabel} />
          {!sceneReady && (
            <p className="absolute inset-0 grid place-items-center text-[.7rem] font-bold uppercase tracking-[.2em] text-paper/45">{copy.loading}</p>
          )}
          <div className="pointer-events-none absolute left-[4.5vw] top-[clamp(96px,14vh,140px)] max-w-[560px] max-[1023px]:left-5 max-[1023px]:top-[84px]">
            <p className="mb-4 flex items-center gap-4 text-[.7rem] font-bold uppercase tracking-[.22em] text-accent-soft max-[600px]:mb-2 max-[600px]:text-[.6rem]">
              <span className="h-[2px] w-10 bg-accent-soft" aria-hidden="true" />
              {copy.eyebrow}
            </p>
            <h2 className="m-0 font-display text-[clamp(2.2rem,4.2vw,4.4rem)] font-normal leading-[1.02] max-[600px]:text-[1.9rem]">
              {copy.titleFirst}
              <span className="block italic text-accent-soft">{copy.titleSecond}</span>
            </h2>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink-deep/85 to-transparent" aria-hidden="true" />
          <div className="pointer-events-none absolute bottom-8 left-[4.5vw] flex items-end gap-4 max-[1023px]:hidden">
            <span className="font-display text-[7rem] italic leading-[.8] text-paper/90 tabular-nums">{padNumber(active + 1)}</span>
            <span className="mb-1 text-[.7rem] font-bold uppercase tracking-[.2em] text-paper/55">
              / {padNumber(JOURNEY.length)}
              <span className="mt-2 flex items-center gap-2 text-paper/70">
                <span className="scroll-cue h-6 w-[2px] bg-accent-soft" aria-hidden="true" />
                {copy.hint}
              </span>
            </span>
          </div>
        </div>

        {/* Stage panel */}
        <div className="relative flex flex-col justify-center gap-7 border-l border-white/10 bg-ink-deep/80 px-[3.5vw] pb-10 pt-24 max-[1023px]:flex-row max-[1023px]:items-center max-[1023px]:gap-5 max-[1023px]:border-l-0 max-[1023px]:border-t max-[1023px]:px-5 max-[1023px]:pb-6 max-[1023px]:pt-5">
          <div className="relative aspect-[4/5] w-full max-w-[340px] [perspective:1200px] max-[1023px]:w-[34vw] max-[1023px]:max-w-[150px] max-[1023px]:shrink-0">
            {JOURNEY.map((item, index) => (
              <div
                key={item.image.src}
                ref={(el) => { cardsRef.current[index] = el; }}
                className="absolute inset-0 overflow-hidden border border-white/15 bg-ink shadow-[0_30px_70px_rgba(0,0,0,.45)] [backface-visibility:hidden]"
                style={index === 0 ? undefined : { opacity: 0, visibility: "hidden" }}
                aria-hidden={index !== active}
              >
                <Image
                  src={item.image.src}
                  alt={index === active ? item.title[locale] : ""}
                  fill
                  sizes="(min-width: 1024px) 340px, 150px"
                  className="object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-deep/85 to-transparent px-4 pb-3 pt-10 text-[.6rem] font-bold uppercase tracking-[.18em] text-paper/80 max-[1023px]:hidden">
                  {copy.realPhoto}
                </span>
              </div>
            ))}
          </div>

          <div className="min-w-0" aria-live="polite">
            <p className="mb-2 text-[.68rem] font-bold uppercase tracking-[.22em] text-accent-soft">
              {copy.stage} {padNumber(active + 1)} / {padNumber(JOURNEY.length)}
            </p>
            <h3 key={`t-${active}`} className="stage-text-in mb-3 font-display text-[clamp(1.6rem,2.4vw,2.4rem)] font-normal leading-[1.08] max-[1023px]:text-[1.35rem]">
              {step.title[locale]}
            </h3>
            <p key={`d-${active}`} className="stage-text-in m-0 max-w-[420px] text-[.95rem] leading-7 text-paper/70 max-[1023px]:text-[.82rem] max-[1023px]:leading-6">
              {step.description[locale]}
            </p>
          </div>

          {/* Stage rail */}
          <nav className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col items-end gap-2.5 max-[1023px]:hidden" aria-label={copy.stepsLabel}>
            <span className="absolute right-[5px] top-0 h-full w-[2px] bg-white/10" aria-hidden="true">
              <span ref={barRef} className="block h-full w-full origin-top scale-y-0 bg-accent-soft" />
            </span>
            {JOURNEY.map((item, index) => (
              <button
                key={item.image.src}
                type="button"
                onClick={() => jumpTo(index)}
                className="group relative flex items-center gap-3"
                aria-label={`${copy.stage} ${index + 1}: ${item.title[locale]}`}
                aria-current={index === active ? "step" : undefined}
              >
                <span className="pointer-events-none whitespace-nowrap text-[.62rem] font-bold uppercase tracking-[.14em] text-paper/0 transition-colors group-hover:text-paper/70">
                  {item.title[locale]}
                </span>
                <span className={`relative z-10 block h-3 w-3 border-2 transition-colors ${index <= active ? "border-accent-soft bg-accent-soft" : "border-white/35 bg-ink-deep"}`} />
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
