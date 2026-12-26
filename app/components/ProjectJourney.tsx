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

export default function ProjectJourney() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].projects.journey;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const activePhoto = photos[activeIndex];
  const activeTitle = copy.steps[activePhoto.step];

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
    if (isPaused || isHovering || prefersReducedMotion || zoom !== null) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % photos.length);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isHovering, isPaused, prefersReducedMotion, zoom]);

  const moveTo = (index: number) => {
    setActiveIndex((index + photos.length) % photos.length);
  };

  const finishSwipe = (endX: number | undefined) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null || endX === undefined || Math.abs(startX - endX) < 48) return;
    moveTo(activeIndex + (startX > endX ? 1 : -1));
  };

  return (
    <>
      <article className="relative mt-20 overflow-hidden rounded-[2rem] bg-ink px-5 py-7 text-white shadow-[0_24px_70px_rgba(20,35,58,.15)] dark:bg-[#101f33] sm:px-9 sm:py-10 lg:rounded-[2.5rem] lg:px-12 lg:py-12">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[26rem] w-[26rem] rounded-full bg-accent/30 blur-3xl" />
        <div className="relative grid gap-8 md:grid-cols-[.8fr_1.2fr] md:items-end lg:gap-12">
          <div className="flex flex-col justify-center py-2">
            <p className="mb-5 flex items-center gap-3 text-[.68rem] font-extrabold uppercase tracking-[.16em] text-[#e2a8ad]">
              <span className="h-px w-8 bg-[#e2a8ad]" />
              {copy.eyebrow}
            </p>
            <h3 className="mb-5 max-w-[560px] font-display text-[clamp(2rem,4vw,3.8rem)] font-semibold leading-[1.02] tracking-[-.05em]">
              {copy.title}
            </h3>
          </div>
          <div className="flex items-end justify-between gap-5 pb-2">
            <p className="mb-0 max-w-[560px] text-sm leading-7 text-white/70 sm:text-[.95rem]">
              {copy.description}
            </p>
            <span className="hidden shrink-0 items-center gap-3 text-xs font-semibold tracking-wide text-white/75 sm:flex">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/[.07] font-display text-sm text-white">
                {photos.length}
              </span>
              {copy.count}
            </span>
          </div>
        </div>

        <div
          className="relative mt-8 overflow-hidden rounded-[1.65rem] border border-white/10 bg-[#0c1726] shadow-[0_24px_70px_rgba(0,0,0,.2)]"
          role="region"
          aria-roledescription={copy.carouselRole}
          aria-label={copy.carouselLabel}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <div
            className="overflow-hidden touch-pan-y"
            onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
            onTouchEnd={(event) => finishSwipe(event.changedTouches[0]?.clientX)}
          >
            <div
              className="flex w-full transition-transform duration-700 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
              aria-live={isPaused || prefersReducedMotion || zoom !== null ? "polite" : "off"}
            >
              {photos.map(({ file, step }, index) => {
                const title = copy.steps[step];
                const alt = step === photos.length - 1 ? copy.coverAlt : title;
                const isActive = index === activeIndex;

                return (
                  <div
                    className="grid w-full flex-none md:grid-cols-[1.18fr_.82fr]"
                    key={file}
                    role="group"
                    aria-roledescription={copy.slideRole}
                    aria-label={`${copy.stepLabel} ${index + 1} ${copy.of} ${photos.length}`}
                    aria-hidden={!isActive}
                  >
                    <div className="relative min-h-[250px] overflow-hidden bg-white/[.04] sm:min-h-[360px] lg:min-h-[470px]">
                      <img
                        className="absolute inset-0 h-full w-full object-cover"
                        src={`/images/${file}`}
                        alt={alt}
                        loading="lazy"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-ink/15 md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-ink/35" />
                      <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-ink/40 px-3.5 py-2 text-[.62rem] font-bold uppercase tracking-[.12em] text-white backdrop-blur-md sm:left-7 sm:top-7">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#d5b986]" />
                        {copy.stepLabel} {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="flex min-h-[300px] flex-col justify-center p-6 sm:p-9 lg:min-h-[470px] lg:p-12">
                      <p className="mb-4 text-[.66rem] font-bold uppercase tracking-[.16em] text-[#d5b986]">
                        {copy.stepLabel} {String(index + 1).padStart(2, "0")}
                      </p>
                      <h4 className="mb-4 font-display text-[clamp(1.7rem,3vw,2.7rem)] font-semibold leading-[1.05] tracking-[-.045em]">
                        {title}
                      </h4>
                      <p className="mb-0 max-w-[420px] text-sm leading-7 text-white/65 sm:text-[.95rem] sm:leading-8">
                        {copy.descriptions[step]}
                      </p>
                      {step === photos.length - 1 && (
                        <p className="mt-4 text-sm font-medium text-white/85">{copy.coverTitle}</p>
                      )}
                      <button
                        type="button"
                        className="mt-7 inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-white/20 px-4 text-xs font-semibold text-white/80 transition hover:border-[#d5b986] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d5b986] disabled:hidden"
                        onClick={() => setZoom(index)}
                        aria-label={`${copy.openPhoto}: ${alt}`}
                        disabled={!isActive}
                      >
                        {copy.openPhoto}
                        <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-[#d5b986] hover:bg-[#d5b986] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d5b986]"
                aria-label={copy.previousStep}
                onClick={() => moveTo(activeIndex - 1)}
              >
                <svg className="h-4 w-4 rotate-180" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white/80 transition hover:border-[#d5b986] hover:bg-[#d5b986] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d5b986]"
                aria-label={copy.nextStep}
                onClick={() => moveTo(activeIndex + 1)}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className="ml-1 text-xs font-semibold tabular-nums text-white/65">
                {String(activeIndex + 1).padStart(2, "0")} <span className="text-white/35">/ {String(photos.length).padStart(2, "0")}</span>
              </span>
              <button
                type="button"
                className="ml-1 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/20 px-3.5 text-xs font-semibold text-white/75 transition hover:border-[#d5b986] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d5b986]"
                aria-label={isPaused ? copy.resumeAuto : copy.pauseAuto}
                aria-pressed={isPaused}
                onClick={() => setIsPaused((paused) => !paused)}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${isPaused ? "bg-white/40" : "bg-[#d5b986]"}`} />
                {isPaused ? copy.resumeAuto : copy.pauseAuto}
              </button>
            </div>

            <nav className="flex items-center gap-1.5" aria-label={copy.navigationLabel}>
              {photos.map(({ step }, index) => (
                <button
                  type="button"
                  className="grid h-8 min-w-3 place-items-center focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#d5b986]"
                  key={index}
                  onClick={() => moveTo(index)}
                  aria-label={`${copy.goToStep} ${index + 1}: ${copy.steps[step]}`}
                  aria-current={index === activeIndex ? "step" : undefined}
                >
                  <span className={`h-1.5 rounded-full transition-all duration-300 ${index === activeIndex ? "w-6 bg-[#d5b986]" : "w-1.5 bg-white/30 hover:bg-white/70"}`} />
                </button>
              ))}
            </nav>
          </div>

          <div className="h-[2px] bg-white/[.06]" aria-hidden="true">
            <span className="block h-full bg-[#d5b986] transition-[width] duration-700 ease-out" style={{ width: `${((activeIndex + 1) / photos.length) * 100}%` }} />
          </div>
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
            className="absolute right-6 top-[18px] rounded-full border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-ink"
            onClick={() => setZoom(null)}
            aria-label={copy.close}
          >
            {copy.close} ×
          </button>
          <img
            className="max-h-[82vh] max-w-[92vw] object-contain"
            src={`/images/${photos[zoom].file}`}
            alt={photos[zoom].step === photos.length - 1 ? copy.coverAlt : copy.steps[photos[zoom].step]}
            loading="eager"
            fetchPriority="high"
            onClick={(event) => event.stopPropagation()}
          />
        </div>,
        portalRoot,
      )}
    </>
  );
}
