"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

const photos = [
  { file: "featured-villa-01.webp", step: 0 },
  { file: "featured-villa-02.webp", step: 1 },
  { file: "featured-villa-03.webp", step: 2 },
  { file: "featured-villa-04.webp", step: 3 },
  { file: "featured-villa-05.webp", step: 4 },
  { file: "featured-villa-06.webp", step: 5 },
  { file: "featured-villa-07.webp", step: 6 },
  { file: "featured-villa-08.webp", step: 7 },
  { file: "featured-villa-09.webp", step: 8 },
  { file: "featured-villa-10.webp", step: 9 },
  { file: "featured-villa-cover.webp", step: 10 },
];

const AUTOPLAY_MS = 6500;

/**
 * Featured villa journey: cinematic crossfade stage, ivory step panel,
 * and a clickable thumbnail timeline of all 11 stages so the whole
 * terrain → livraison arc is visible at a glance.
 */
export default function ProjectJourney() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].projects.journey;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const activePhoto = photos[activeIndex];
  const activeTitle = copy.steps[activePhoto.step];
  const isFinal = activeIndex === photos.length - 1;
  const autoplayRunning = isVisible && !isPaused && !isHovering && !prefersReducedMotion && zoom === null;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    document.body.style.overflow = zoom === null ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [zoom]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setZoom(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  useEffect(() => {
    if (!autoplayRunning) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % photos.length);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, autoplayRunning]);

  // Keep the active thumbnail in view inside the rail (without scrolling the page).
  useEffect(() => {
    const rail = railRef.current;
    const active = rail?.querySelector<HTMLElement>("[data-active='true']");
    if (!rail || !active) return;
    const target = active.offsetLeft - rail.clientWidth / 2 + active.clientWidth / 2;
    rail.scrollTo({ left: target, behavior: prefersReducedMotion ? "auto" : "smooth" });
  }, [activeIndex, prefersReducedMotion]);

  const moveTo = (index: number) => {
    setActiveIndex((index + photos.length) % photos.length);
  };

  const finishSwipe = (endX: number | undefined) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null || endX === undefined || Math.abs(startX - endX) < 48) return;
    moveTo(activeIndex + (startX > endX ? 1 : -1));
  };

  const onStageKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") { event.preventDefault(); moveTo(activeIndex + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); moveTo(activeIndex - 1); }
  };

  return (
    <>
      <article
        ref={sectionRef}
        className="relative mt-20 overflow-hidden border-t-4 border-accent bg-ink px-5 py-10 text-white dark:bg-[#101f33] sm:px-9 sm:py-12 lg:px-12"
        data-reveal="up"
      >
        {/* Ghost step numeral, architectural backdrop */}
        <span
          className="pointer-events-none absolute -top-10 right-2 select-none font-display text-[13rem] italic leading-none text-paper/[.045] max-[800px]:text-[8rem]"
          aria-hidden="true"
        >
          {String(activeIndex + 1).padStart(2, "0")}
        </span>

        <div className="relative grid gap-8 md:grid-cols-[.8fr_1.2fr] md:items-end lg:gap-12">
          <div className="flex flex-col justify-center py-2" data-reveal="up">
            <p className="mb-5 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent-soft">
              <span className="h-[2px] w-12 bg-accent-soft" data-reveal="rule" data-reveal-delay="150" />
              {copy.eyebrow}
            </p>
            <h3 className="mb-5 max-w-[560px] font-display text-[clamp(2.2rem,4vw,3.9rem)] font-normal italic leading-[1.05]">
              {copy.title}
            </h3>
          </div>
          <div className="flex items-end justify-between gap-5 pb-2" data-reveal="up" data-reveal-delay="120">
            <p className="mb-0 max-w-[560px] text-sm leading-7 text-white/70 sm:text-[.95rem]">
              {copy.description}
            </p>
            <span className="hidden shrink-0 items-center gap-3 text-xs font-semibold tracking-wide text-white/75 sm:flex">
              <span className="grid h-12 w-12 place-items-center bg-accent font-display text-lg italic text-paper">
                {photos.length}
              </span>
              {copy.count}
            </span>
          </div>
        </div>

        <div
          className="relative mt-10 border border-white/15 bg-ink-deep"
          role="region"
          aria-roledescription={copy.carouselRole}
          aria-label={copy.carouselLabel}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onKeyDown={onStageKeyDown}
        >
          <div className="grid lg:grid-cols-[1fr_360px]">
            {/* Cinematic stage: stacked crossfade + slow Ken Burns */}
            <div
              className="relative aspect-[16/10] touch-pan-y overflow-hidden max-[800px]:aspect-[4/3]"
              onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
              onTouchEnd={(event) => finishSwipe(event.changedTouches[0]?.clientX)}
              aria-live={isPaused || prefersReducedMotion || zoom !== null ? "polite" : "off"}
            >
              {photos.map(({ file, step }, index) => {
                const title = copy.steps[step];
                const alt = step === photos.length - 1 ? copy.coverAlt : title;
                const isActive = index === activeIndex;
                return (
                  <div
                    key={file}
                    className={`absolute inset-0 transition-opacity duration-[900ms] ease-out motion-reduce:transition-none ${
                      isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
                    }`}
                    role="group"
                    aria-roledescription={copy.slideRole}
                    aria-label={`${copy.stepLabel} ${index + 1} ${copy.of} ${photos.length}: ${title}`}
                    aria-hidden={!isActive}
                  >
                    <img
                      className={`h-full w-full object-cover ${isActive && !prefersReducedMotion ? "journey-kenburns" : ""}`}
                      src={`/images/${file}`}
                      alt={isActive ? alt : ""}
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                  </div>
                );
              })}
              <span className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-ink-deep/75 via-transparent to-ink-deep/25" />
              <span className="absolute left-5 top-5 z-30 inline-flex items-center gap-2.5 bg-ink-deep/75 px-3.5 py-2 text-[.62rem] font-bold uppercase tracking-[.16em] text-white backdrop-blur-md sm:left-7 sm:top-7">
                <span className="h-1.5 w-1.5 bg-accent-soft" />
                {copy.stepLabel} {String(activeIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </span>
              {/* Before → after anchors */}
              <span className="absolute bottom-5 left-5 z-30 hidden font-display text-[.95rem] italic text-white/85 sm:block">
                {copy.steps[0]}
              </span>
              <span className="absolute bottom-5 right-5 z-30 hidden font-display text-[.95rem] italic text-accent-soft sm:block">
                {copy.steps[photos.length - 1]}
              </span>
              {/* Autoplay progress */}
              <span className="absolute inset-x-0 bottom-0 z-30 h-[3px] bg-white/15" aria-hidden="true">
                {autoplayRunning && (
                  <span
                    key={activeIndex}
                    className="journey-progress-bar block h-full bg-accent-soft"
                  />
                )}
              </span>
            </div>

            {/* Ivory step panel */}
            <div className="relative flex flex-col justify-between bg-paper text-ink dark:bg-[#16233a] dark:text-paper">
              <div key={activeIndex} className="journey-panel-in p-6 sm:p-9 lg:p-10">
                <div className="mb-6 flex items-baseline gap-3">
                  <span className={`font-display text-[3.4rem] italic leading-none ${isFinal ? "text-accent dark:text-accent-soft" : "text-ink dark:text-paper"}`}>
                    {String(activeIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-lg italic text-muted dark:text-paper/50">
                    / {String(photos.length).padStart(2, "0")}
                  </span>
                  <span className="ml-auto h-[2px] w-10 bg-accent" aria-hidden="true" />
                </div>
                <p className="mb-3 text-[.66rem] font-bold uppercase tracking-[.22em] text-accent dark:text-accent-soft">
                  {copy.stepLabel} {String(activeIndex + 1).padStart(2, "0")}
                </p>
                <h4 className="mb-4 font-display text-[clamp(1.7rem,2.6vw,2.4rem)] font-normal leading-[1.1]">
                  {activeTitle}
                </h4>
                <p className="mb-0 text-sm leading-7 text-muted dark:text-paper/70 sm:text-[.95rem] sm:leading-8">
                  {copy.descriptions[activePhoto.step]}
                </p>
                {isFinal && (
                  <p className="mt-5 border-l-2 border-accent pl-4 font-display text-[1.05rem] italic leading-relaxed text-ink dark:text-paper">
                    {copy.coverTitle}
                  </p>
                )}
                <button
                  type="button"
                  className="mt-8 inline-flex min-h-11 w-fit items-center gap-2 border-2 border-accent px-5 text-[.72rem] font-bold uppercase tracking-[.14em] text-accent transition-colors hover:bg-accent hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent dark:border-accent-soft dark:text-accent-soft dark:hover:bg-accent dark:hover:text-paper"
                  onClick={() => setZoom(activeIndex)}
                  aria-label={`${copy.openPhoto}: ${activeTitle}`}
                >
                  {copy.openPhoto}
                  <span aria-hidden="true">↗</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5 border-t border-line px-6 py-4 dark:border-white/12 sm:px-9 lg:px-10">
                <button
                  type="button"
                  className="grid h-11 w-11 shrink-0 place-items-center border border-ink/25 text-ink transition-colors hover:border-accent hover:bg-accent hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent dark:border-white/30 dark:text-paper"
                  aria-label={copy.previousStep}
                  onClick={() => moveTo(activeIndex - 1)}
                >
                  <svg className="h-4 w-4 rotate-180" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="grid h-11 w-11 shrink-0 place-items-center border border-ink/25 text-ink transition-colors hover:border-accent hover:bg-accent hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent dark:border-white/30 dark:text-paper"
                  aria-label={copy.nextStep}
                  onClick={() => moveTo(activeIndex + 1)}
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="ml-auto inline-flex min-h-11 items-center gap-2.5 border border-ink/25 px-4 text-[.72rem] font-bold uppercase tracking-[.12em] text-ink/80 transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent dark:border-white/30 dark:text-paper/85 dark:hover:border-accent-soft dark:hover:text-accent-soft"
                  aria-label={isPaused ? copy.resumeAuto : copy.pauseAuto}
                  aria-pressed={isPaused}
                  onClick={() => setIsPaused((paused) => !paused)}
                >
                  <span className={`h-1.5 w-1.5 ${isPaused ? "bg-ink/35 dark:bg-white/40" : "bg-accent dark:bg-accent-soft"}`} />
                  {isPaused ? copy.resumeAuto : copy.pauseAuto}
                </button>
              </div>
            </div>
          </div>

          {/* Timeline rail: every stage at a glance */}
          <nav className="border-t border-white/12 bg-ink-deep/60" aria-label={copy.navigationLabel}>
            <div className="relative h-[3px] bg-white/10" aria-hidden="true">
              <span
                className="absolute inset-y-0 left-0 bg-accent transition-[width] duration-700 ease-out motion-reduce:transition-none"
                style={{ width: `${((activeIndex + 1) / photos.length) * 100}%` }}
              />
            </div>
            <div
              ref={railRef}
              className="journey-rail flex gap-0 overflow-x-auto scroll-smooth lg:grid lg:grid-cols-11 lg:overflow-visible"
            >
              {photos.map(({ file, step }, index) => {
                const isActive = index === activeIndex;
                const isDone = index < activeIndex;
                return (
                  <button
                    type="button"
                    key={file}
                    data-active={isActive}
                    onClick={() => moveTo(index)}
                    aria-label={`${copy.goToStep} ${index + 1}: ${copy.steps[step]}`}
                    aria-current={isActive ? "step" : undefined}
                    className={`group relative min-h-[44px] w-[118px] shrink-0 border-r border-white/10 p-2.5 text-left transition-colors last:border-r-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-soft lg:w-auto ${
                      isActive ? "bg-accent" : "hover:bg-white/[.06]"
                    }`}
                  >
                    <span className="relative block overflow-hidden">
                      <img
                        className={`aspect-[16/10] w-full object-cover transition duration-500 motion-reduce:transition-none ${
                          isActive ? "" : "opacity-55 saturate-[.65] group-hover:opacity-90 group-hover:saturate-100"
                        }`}
                        src={`/images/${file}`}
                        alt=""
                        loading="lazy"
                      />
                      {isDone && !isActive && (
                        <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center bg-accent text-[.55rem] font-bold text-paper" aria-hidden="true">
                          ✓
                        </span>
                      )}
                    </span>
                    <span className={`mt-2 block font-display text-[.95rem] italic leading-none ${isActive ? "text-paper" : isDone ? "text-accent-soft" : "text-white/45"}`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className={`mt-1 block text-[.6rem] font-bold uppercase leading-[1.45] tracking-[.08em] ${isActive ? "text-paper" : "text-white/55 group-hover:text-white/85"}`}>
                      {copy.steps[step]}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
        <p className="mt-4 text-center text-[.65rem] font-semibold uppercase tracking-[.14em] text-white/45 sm:hidden">{copy.swipeHint}</p>
      </article>

      {zoom !== null && portalRoot && createPortal(
        <div
          className="fixed inset-0 z-[110] grid place-items-center bg-black/95 px-5 pb-5 pt-[60px] max-[480px]:px-[10px] max-[480px]:pb-[10px] max-[480px]:pt-[54px]"
          role="dialog"
          aria-modal="true"
          aria-label={copy.steps[photos[zoom].step]}
          onClick={() => setZoom(null)}
        >
          <button
            type="button"
            className="absolute right-6 top-[18px] bg-accent px-5 py-2.5 text-[.78rem] font-bold uppercase tracking-[.14em] text-white transition-colors hover:bg-paper hover:text-ink"
            onClick={() => setZoom(null)}
            aria-label={copy.close}
          >
            {copy.close} ×
          </button>
          <figure className="m-0 max-w-[92vw]">
            <img
              className="max-h-[78vh] w-full object-contain"
              src={`/images/${photos[zoom].file}`}
              alt={photos[zoom].step === photos.length - 1 ? copy.coverAlt : copy.steps[photos[zoom].step]}
              loading="eager"
              fetchPriority="high"
              onClick={(event) => event.stopPropagation()}
            />
            <figcaption className="mt-4 flex items-baseline justify-between gap-4 text-paper">
              <span className="font-display text-lg italic">{copy.steps[photos[zoom].step]}</span>
              <span className="text-xs font-bold uppercase tracking-[.16em] text-accent-soft">
                {copy.stepLabel} {String(zoom + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>
        </div>,
        portalRoot,
      )}
    </>
  );
}
