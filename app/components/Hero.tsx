"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowIcon } from "./Icons";
import { MESSAGES } from "../data/messages";
import { REACH } from "../data/reach";
import { PROJECTS } from "../data/site";
import { useLanguage } from "./LanguageProvider";
import type { SiteProgress, SiteScene } from "./hero/siteScene";
import { plotSketch, type PlotSketch } from "./hero/sketch";

/** Each headline line gets its own voice: italic serif, upright serif, light sans. */
const LINE_STYLES = [
  "font-display italic font-normal text-accent dark:text-accent-soft",
  "font-display font-normal",
  "font-sans font-light tracking-[-.04em]",
];

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

/**
 * The 3D view lives in a rectangle; without this, the grid, plinth or a palm that
 * crosses its edge stops on a hard straight line and looks cut. Fading every edge
 * lets the scene melt into the page instead.
 */
const SCENE_FADE_MASK = [
  "linear-gradient(to right, transparent 0%, #000 14%, #000 94%, transparent 100%)",
  "linear-gradient(to bottom, transparent 0%, #000 7%, #000 88%, transparent 100%)",
].join(", ");
const SCENE_FADE: React.CSSProperties = {
  maskImage: SCENE_FADE_MASK,
  maskComposite: "intersect",
  WebkitMaskImage: SCENE_FADE_MASK,
  WebkitMaskComposite: "source-in",
};

/**
 * Start downloading three.js and the scene as soon as this client module runs,
 * in parallel with hydration, instead of waiting for the hero's effect.
 */
const sceneModule = typeof window === "undefined" ? null : import("./hero/siteScene");

export default function Hero() {
  const { locale, localize } = useLanguage();
  const copy = REACH[locale].hero;
  const trades = MESSAGES[locale].hero.trades;
  const sectionRef = useRef<HTMLElement>(null);
  const figures: [string, string][] = [...copy.figures, [String(PROJECTS.length), copy.stats]];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SiteScene | null>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [caption, setCaption] = useState(copy.scene.plan);
  const [turned, setTurned] = useState(false);
  const [ready, setReady] = useState(false);
  const [sketch, setSketch] = useState<(PlotSketch & { w: number; h: number }) | null>(null);

  // Line drawing of the plot, projected with the 3D camera so the canvas fades in exactly on top of it.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const measure = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (width > 0 && height > 0) setSketch({ ...plotSketch(width, height), w: width, h: height });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  // The scene is created once; captions must follow a language switch.
  const sceneCopy = useRef(copy.scene);
  sceneCopy.current = copy.scene;

  // 3D building that assembles on a loop (hero/siteScene.ts). three.js is loaded
  // after first paint so the headline never waits for it; the canvas fades in.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let scene: SiteScene | null = null;
    let disposed = false;
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const describe = ({ stage, floor }: SiteProgress) => {
      const text = sceneCopy.current;
      return stage === "structure" ? text.structure.replace("{n}", String(floor)) : text[stage];
    };

    let visible = true;
    const sync = () => (visible && !document.hidden ? scene?.start() : scene?.stop());
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const themeWatch = new MutationObserver(() => scene?.setDark(root.classList.contains("dark")));
    const onResize = () => scene?.resize();
    const onMove = (event: PointerEvent) =>
      scene?.setPointer(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);

    // Drag (mouse) or horizontal swipe (touch) turns the model; vertical swipes still scroll the page.
    let dragX: number | null = null;
    let dragY = 0;
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragX = event.clientX;
      dragY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };
    const onDrag = (event: PointerEvent) => {
      if (dragX === null) return;
      // Mouse can also tilt the view; on touch, vertical movement belongs to page scrolling.
      const tiltBy = event.pointerType === "mouse" ? (event.clientY - dragY) * 0.005 : 0;
      scene?.rotateBy((event.clientX - dragX) * 0.008, tiltBy);
      dragX = event.clientX;
      dragY = event.clientY;
      setTurned(true);
    };
    const onUp = () => {
      if (dragX === null) return;
      dragX = null;
      scene?.release();
    };

    (sceneModule ?? import("./hero/siteScene")).then(({ createSiteScene }) => {
      if (disposed) return;
      scene = sceneRef.current = createSiteScene(canvas, {
        dark: root.classList.contains("dark"),
        still,
        onReady: () => setReady(true),
        onProgress: (progress) => {
          setCaption(describe(progress));
          if (barRef.current) barRef.current.style.transform = `scaleX(${progress.ratio})`;
        },
      });
      io.observe(canvas);
      themeWatch.observe(root, { attributes: true, attributeFilter: ["class"] });
      window.addEventListener("resize", onResize);
      document.addEventListener("visibilitychange", sync);
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) window.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointermove", onDrag);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onUp);
      sync();
    });

    return () => {
      disposed = true;
      io.disconnect();
      themeWatch.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onDrag);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      document.removeEventListener("visibilitychange", sync);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // The entrance is pure CSS (globals.css, "Hero intro") so it starts on first paint.
      const scroll = { trigger: section, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero-media]", { yPercent: 12, ease: "none", scrollTrigger: scroll });
      gsap.to("[data-hero-copy]", { yPercent: -12, autoAlpha: 0, ease: "none", scrollTrigger: { ...scroll, start: "20% top", end: "70% top" } });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section ref={sectionRef} id="top" className="relative isolate overflow-hidden bg-paper text-ink transition-colors duration-500 dark:bg-[#050505] dark:text-paper split:h-[100svh] split:min-h-[640px]">
        {/* The 3D building site, floating unframed beside the type. */}
        <div data-hero-media className="-z-10 split:absolute split:inset-y-0 split:right-0 split:w-[60vw] stack:relative stack:mx-auto stack:mb-[76px] stack:aspect-square stack:max-h-[46svh] stack:w-full">
          {/* While three.js loads: the empty plot, drawn from the 3D camera's first viewpoint. */}
          {sketch && (
            <svg
              viewBox={`0 0 ${sketch.w} ${sketch.h}`}
              style={SCENE_FADE}
              className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-[900ms] ease-out ${ready ? "opacity-0" : "opacity-100"}`}
              aria-hidden="true"
            >
              <path d={sketch.sides} className="fill-[#d6c8b0] dark:fill-[#101010]" />
              <path d={sketch.top} className="fill-[#e7ddcc] dark:fill-[#171717]" />
              <path d={sketch.grid} fill="none" strokeWidth="1" className="stroke-[#9c8a6c]/35 dark:stroke-[#d4b787]/15" />
              <path d={sketch.plan} fill="none" strokeWidth="1.5" strokeDasharray="6 5" className="stroke-[#651c24]/70 dark:stroke-[#d4b787]/70" />
            </svg>
          )}
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={copy.scene.label}
            style={SCENE_FADE}
            className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y select-none transition-opacity duration-700 ease-out active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`}
          />
          {/* View controls: turn, zoom, reset. */}
          <div className={`absolute right-[3%] top-1/2 flex -translate-y-1/2 flex-col gap-2 transition-opacity duration-700 stack:right-1 ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            {([
              ["left", () => sceneRef.current?.nudge(Math.PI / 4), "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"],
              ["right", () => sceneRef.current?.nudge(-Math.PI / 4), "m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13"],
              ["zoomIn", () => sceneRef.current?.zoomBy(1.2), "M12 5v14M5 12h14"],
              ["zoomOut", () => sceneRef.current?.zoomBy(1 / 1.2), "M5 12h14"],
              ["reset", () => { sceneRef.current?.resetView(); sceneRef.current?.replay(); }, "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"],
            ] as const).map(([key, action, path]) => (
              <button
                key={key}
                type="button"
                onClick={() => { action(); setTurned(true); }}
                aria-label={copy.scene.controls[key]}
                title={copy.scene.controls[key]}
                className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 bg-paper/80 text-ink/75 shadow-[0_8px_24px_rgba(0,0,0,.08)] backdrop-blur-md transition-colors hover:border-accent hover:bg-accent hover:text-paper dark:border-white/12 dark:bg-[#111]/80 dark:text-paper/80 dark:hover:border-accent-soft dark:hover:bg-accent-soft dark:hover:text-[#0a0a0a] stack:h-9 stack:w-9"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
              </button>
            ))}
          </div>
          {/* Live caption: what is being built right now, with the build's progress. */}
          <div className="pointer-events-none absolute bottom-[7%] left-[42%] flex min-w-[240px] -translate-x-1/2 flex-col items-center gap-2 rounded-2xl bg-paper/75 px-4 py-2.5 backdrop-blur-md dark:bg-[#050505]/70 split:bottom-[3.5%] stack:bottom-auto stack:top-full" aria-hidden="true">
            <p className="m-0 flex items-center gap-2.5 whitespace-nowrap text-[.68rem] font-semibold uppercase tracking-[.2em] text-ink/70 dark:text-paper/70">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4fd18b]" />
              {caption}
            </p>
            <span className="block h-[2px] w-full overflow-hidden rounded-full bg-ink/12 dark:bg-paper/15">
              <span ref={barRef} className="block h-full w-full origin-left scale-x-0 bg-accent dark:bg-accent-soft" />
            </span>
            <span className={`flex items-center gap-2 whitespace-nowrap text-[.68rem] font-medium tracking-[.08em] text-ink/50 transition-opacity duration-700 dark:text-paper/45 ${ready && !turned ? "opacity-100" : "opacity-0"}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" /><path d="M3 21v-5h5" />
              </svg>
              {copy.scene.rotate}
            </span>
          </div>
        </div>
        {/* Soft burgundy light behind the type. */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(40%_45%_at_18%_60%,rgba(212,183,135,.22),transparent_70%)] dark:bg-[radial-gradient(40%_45%_at_18%_60%,rgba(101,28,36,.32),transparent_70%)]" aria-hidden="true" />

        <div className="pointer-events-none mx-auto flex h-full max-w-[1500px] flex-col px-[4.5vw] [&_a]:pointer-events-auto split:pb-9 split:pt-[118px] stack:mt-2 stack:max-w-[680px] stack:pb-12 max-[800px]:px-5 max-[480px]:px-4">
          <div data-hero-copy className="flex flex-1 flex-col justify-center">
            <p data-hero-fade style={delay(0)} className="m-0 mb-7 text-[.68rem] font-semibold uppercase tracking-[.32em] text-ink/60 dark:text-paper/60 stack:mb-5">
              {copy.eyebrow}
            </p>

            <h1 className="m-0 text-[clamp(3rem,min(7.2vw,11.5svh),8.4rem)] leading-[.94] tracking-[-.02em] stack:text-[clamp(2.6rem,12vw,4.6rem)]">
              {copy.titleLines.map((line, index) => (
                <span key={line} className="block overflow-hidden pb-[.06em]">
                  <span data-hero-line style={delay(index)} className={`block ${LINE_STYLES[index]}`}>{line}</span>
                </span>
              ))}
            </h1>

            <p data-hero-fade style={delay(3)} className="m-0 mt-7 max-w-[400px] text-[.95rem] leading-[1.75] text-ink/70 dark:text-paper/60 [@media(max-height:799px)_and_(min-width:1024px)]:hidden">
              {copy.description}
            </p>

            <div data-hero-fade style={delay(4)} className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-5">
              <Link
                href={localize("/contact")}
                className="group inline-flex min-h-[54px] items-center gap-4 rounded-full bg-[#0a0a0a] py-1.5 pl-7 pr-1.5 text-[.78rem] font-bold uppercase tracking-[.14em] text-paper dark:bg-paper dark:text-[#0a0a0a] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(212,183,135,.25)] max-[480px]:w-full max-[480px]:justify-between"
              >
                {copy.quote}
                <span className="grid h-[42px] w-[42px] place-items-center rounded-full bg-accent text-paper transition-transform duration-300 group-hover:-rotate-45">
                  <ArrowIcon size={16} />
                </span>
              </Link>
              <a href="#chantier" className="group inline-flex items-center gap-3.5 text-[.72rem] font-semibold uppercase leading-[1.45] tracking-[.16em] text-ink/80 transition-colors hover:text-ink dark:text-paper/80 dark:hover:text-paper">
                <span className="grid h-[54px] w-[54px] place-items-center rounded-full border border-ink/25 transition-[border-color,transform] duration-300 group-hover:scale-105 group-hover:border-accent dark:border-paper/25 dark:group-hover:border-accent-soft">
                  <span className="ml-0.5 h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-current" aria-hidden="true" />
                </span>
                <span className="max-w-[150px]">{copy.watch}</span>
              </a>
            </div>
            <p data-hero-fade style={delay(4)} className="m-0 mt-3 pl-7 text-[.7rem] text-ink/45 dark:text-paper/40 max-[480px]:pl-0 max-[480px]:text-center">
              {copy.reassurance}
            </p>
          </div>

          {/* Bottom bar: key figures. */}
          <div data-hero-fade style={delay(5)} className="mt-10 flex items-end justify-between gap-8">
            <dl className="m-0 flex gap-0">
              {figures.map(([value, label], index) => (
                <div key={label} className={`flex flex-col-reverse gap-1 ${index > 0 ? "border-l border-ink/15 pl-6 dark:border-white/12 max-[480px]:pl-4" : ""} ${index < figures.length - 1 ? "pr-6 max-[480px]:pr-4" : ""}`}>
                  <dt className="max-w-[110px] text-[.68rem] font-semibold uppercase leading-[1.45] tracking-[.16em] text-ink/55 dark:text-paper/45">{label}</dt>
                  <dd className="m-0 text-[1.45rem] font-semibold leading-none tracking-[-.02em]">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Side note in the bottom-right corner, like the small spec text of a product page. */}
        <p data-hero-fade style={delay(3)} className="pointer-events-none absolute bottom-10 right-[4.5vw] m-0 hidden max-w-[170px] text-right text-[.68rem] font-semibold uppercase leading-[1.9] tracking-[.2em] text-ink/75 dark:text-paper/75 stack:hidden">
          {copy.side}
        </p>
      </section>

      <div className="group relative z-10 overflow-hidden bg-accent py-3 text-paper" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-0 motion-reduce:animate-none group-hover:[animation-play-state:paused]">
          {[0, 1].map((half) => (
            <span key={half} className="flex shrink-0 items-center">
              {trades.map((trade) => (
                <span key={`${half}-${trade}`} className="flex items-center whitespace-nowrap">
                  <span className="px-5 font-display text-[1.02rem] italic tracking-wide">{trade}</span>
                  <span className="text-[.55rem] text-accent-soft">◆</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
