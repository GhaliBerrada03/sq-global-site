"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { REACH } from "../data/reach";
import { useLanguage } from "./LanguageProvider";

/** Real photos of one villa built by the company, from fresh slab to finished house. */
const FRAMES = [
  { src: "/images/featured-villa-02.webp", width: 960, height: 1280 },
  { src: "/images/featured-villa-03.webp", width: 1280, height: 720 },
  { src: "/images/featured-villa-05.webp", width: 1204, height: 1600 },
  { src: "/images/featured-villa-04.webp", width: 1280, height: 720 },
  { src: "/images/featured-villa-09.webp", width: 960, height: 1280 },
];
const LAST = FRAMES.length - 1;
const FIRST_HOLD_MS = 900;
const STEP_MS = 1000; // ≈ 5 s from slab to villa

/**
 * Hero time-lapse: the villa "builds itself" in about five seconds using the
 * real site photos. Each frame only shows once it has loaded, so a slow
 * connection never sees a blank card; it simply plays a little slower.
 */
export default function HeroTimelapse() {
  const { locale } = useLanguage();
  const copy = REACH[locale].hero.timelapse;
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState<boolean[]>(() => FRAMES.map(() => false));
  const [run, setRun] = useState(0);
  const loadedRef = useRef(loaded);
  loadedRef.current = loaded;
  const done = step === LAST;

  const markLoaded = useCallback((index: number) => {
    setLoaded((current) => (current[index] ? current : current.map((value, i) => (i === index ? true : value))));
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStep(LAST);
      return;
    }
    setStep(0);
    let timer = 0;
    let current = 0;
    const advance = () => {
      const next = current + 1;
      if (next > LAST) return;
      // Wait for the next photo rather than showing an empty frame.
      if (!loadedRef.current[next]) {
        timer = window.setTimeout(advance, 120);
        return;
      }
      current = next;
      setStep(next);
      if (next < LAST) timer = window.setTimeout(advance, STEP_MS);
    };
    timer = window.setTimeout(advance, FIRST_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [run]);

  return (
    <figure className="relative m-0 aspect-[4/5] w-[min(76%,470px)] overflow-hidden border border-white/15 bg-ink shadow-[0_40px_90px_rgba(0,0,0,.5)] max-[1023px]:w-[min(64%,290px)]">
      {FRAMES.map((frame, index) => (
        <Image
          key={frame.src}
          src={frame.src}
          alt={index === LAST ? copy.alt : ""}
          aria-hidden={index !== step}
          fill
          sizes="(min-width: 1024px) 470px, 70vw"
          quality={70}
          priority={index === 0}
          loading={index === 0 ? undefined : "eager"}
          fetchPriority={index === 0 ? "high" : "low"}
          onLoad={() => markLoaded(index)}
          className={`object-cover transition-[opacity,transform] ease-out motion-reduce:transition-none ${
            index === step ? "scale-100 opacity-100 duration-[700ms,1600ms]" : index < step ? "scale-[1.04] opacity-0 duration-700" : "scale-[1.08] opacity-0 duration-0"
          }`}
        />
      ))}
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-deep/90 via-ink-deep/10 to-ink-deep/40" aria-hidden="true" />

      <figcaption className="absolute inset-x-0 top-0 flex items-center gap-2 p-4 text-[.6rem] font-bold uppercase tracking-[.18em] text-paper/85">
        <span className={`h-2 w-2 rounded-full ${done ? "bg-[#4fd18b]" : "animate-pulse bg-[#ff4d4d]"}`} aria-hidden="true" />
        {copy.label}
      </figcaption>

      <div className="absolute inset-x-0 bottom-0 p-5 text-paper max-[480px]:p-4" aria-live="polite">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="m-0 font-display text-[.95rem] italic text-accent-soft tabular-nums">
              {String(step + 1).padStart(2, "0")} / {String(FRAMES.length).padStart(2, "0")}
            </p>
            <p key={`${run}-${step}`} className="stage-text-in m-0 font-display text-[1.45rem] leading-tight max-[480px]:text-[1.15rem]">
              {copy.steps[step]}
            </p>
            {done && <p className="stage-text-in m-0 mt-0.5 text-[.75rem] text-paper/65">{copy.done}</p>}
          </div>
          {done && (
            <button
              type="button"
              onClick={() => setRun((value) => value + 1)}
              className="stage-text-in inline-flex shrink-0 items-center gap-1.5 border border-paper/40 px-3 py-2 text-[.62rem] font-bold uppercase tracking-[.16em] transition-colors hover:border-paper hover:bg-paper/10"
            >
              <span aria-hidden="true">↻</span> {copy.replay}
            </button>
          )}
        </div>
        <div className="flex gap-1" aria-hidden="true">
          {FRAMES.map((frame, index) => (
            <span key={frame.src} className="h-[3px] flex-1 overflow-hidden bg-white/20">
              <span
                className={`block h-full origin-left bg-accent-soft transition-transform ease-linear ${index <= step ? "scale-x-100" : "scale-x-0"}`}
                style={{ transitionDuration: index === step && step > 0 ? `${STEP_MS * 0.6}ms` : "0ms" }}
              />
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
