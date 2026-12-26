"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowIcon } from "./Icons";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

/** Counts a stat up from zero the first time it scrolls into view.
 *  Renders the final value on the server / without JS, and jumps
 *  straight to it under prefers-reduced-motion. */
function CountUp({ value }: { value: string }) {
  const match = value.match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? match[2] : "";
  const pad = match ? match[1].length : 0;
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (target === null || started.current) return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const run = () => {
      if (started.current) return;
      started.current = true;
      const duration = 1500;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(String(Math.round(target * eased)).padStart(pad, "0") + suffix);
        if (t < 1) raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          run();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [target, suffix, pad]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}

export default function Hero() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].hero;

  return (
    <section className="relative flex min-h-[calc(100svh-76px)] flex-col overflow-hidden bg-ink-deep text-paper max-[800px]:min-h-[calc(100svh-64px)]" id="top">
      <img
        className="absolute inset-0 h-full w-full scale-[1.12] object-cover animate-hero-image-in motion-reduce:animate-none" data-parallax="0.07" data-parallax-scale="1.12"
        src="/images/villa-piscine-verte.webp"
        alt={copy.imageAlt}
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-deep/90 via-ink-deep/60 to-ink-deep/15 max-[800px]:bg-gradient-to-t max-[800px]:from-ink-deep/95 max-[800px]:via-ink-deep/70 max-[800px]:to-ink-deep/30" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-deep/85 to-transparent" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1500px] flex-1 flex-col justify-end px-[4.5vw] pb-14 pt-24 max-[800px]:px-5 max-[800px]:pb-10 max-[480px]:px-4">
        <p className="mb-6 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-paper/85 animate-hero-content-in [animation-delay:80ms] motion-reduce:animate-none">
          <span className="h-[2px] w-12 bg-accent-soft" aria-hidden="true" data-reveal="rule" />
          {copy.eyebrow}
        </p>
        <h1 className="mb-6 max-w-[900px] font-display text-[clamp(3.6rem,7.5vw,7.5rem)] font-normal leading-[1.02] tracking-[-.01em] animate-hero-content-in [animation-delay:180ms] motion-reduce:animate-none max-[800px]:text-[clamp(2.9rem,13vw,4.6rem)]">
          <span className="block">{copy.title}</span>
          <span className="block italic text-accent-soft">{copy.emphasis}</span>
        </h1>
        <p className="mb-3 font-display text-[clamp(1.05rem,1.6vw,1.35rem)] italic text-paper/90 animate-hero-content-in [animation-delay:280ms] motion-reduce:animate-none">
          {copy.tagline}
        </p>
        <p className="max-w-[560px] text-[clamp(.98rem,1.25vw,1.12rem)] leading-[1.7] text-paper/80 animate-hero-content-in [animation-delay:360ms] motion-reduce:animate-none">
          {copy.description}
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3 animate-hero-content-in [animation-delay:460ms] motion-reduce:animate-none max-[480px]:flex-col max-[480px]:items-stretch">
          <a className="inline-flex min-h-[54px] items-center justify-center gap-3 bg-accent px-7 text-[.8rem] font-bold uppercase tracking-[.14em] text-paper transition-colors hover:bg-paper hover:text-ink" href="#contact">
            {copy.startProject} <ArrowIcon size={16} />
          </a>
          <a className="inline-flex min-h-[54px] items-center justify-center gap-3 border border-paper/60 px-7 text-[.8rem] font-bold uppercase tracking-[.14em] text-paper transition-colors hover:border-paper hover:bg-paper/10" href="#projets">
            {copy.viewProjects}
          </a>
        </div>
      </div>

      <div className="relative z-10 border-t border-paper/25 bg-ink-deep/60 backdrop-blur-md">
        <dl className="mx-auto grid max-w-[1500px] grid-cols-4 max-[800px]:grid-cols-2">
          {copy.stats.map(([value, label], index) => (
            <div
              key={label}
              className={`flex items-baseline gap-3 px-[2vw] py-5 max-[800px]:flex-col max-[800px]:items-start max-[800px]:gap-1.5 max-[800px]:px-5 max-[800px]:py-4 ${index > 0 ? "border-l border-paper/20" : ""} ${index === 2 ? "max-[800px]:border-l-0 max-[800px]:border-t max-[800px]:border-paper/20" : ""} ${index === 3 ? "max-[800px]:border-t max-[800px]:border-paper/20" : ""}`}
            >
              <dt className="order-2 text-[.66rem] font-bold uppercase leading-[1.5] tracking-[.16em] text-paper/70">{label}</dt>
              <dd className="order-1 m-0 font-display text-[clamp(1.7rem,2.6vw,2.4rem)] italic leading-none text-paper">
                <CountUp value={value} />
                {value === "360°" && (
                  <span className="sr-only"> — {copy.badgeFirst} {copy.badgeSecond}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="group relative z-10 overflow-hidden bg-accent py-3 text-paper" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-0 motion-reduce:animate-none group-hover:[animation-play-state:paused]">
          {[0, 1].map((half) => (
            <span key={half} className="flex shrink-0 items-center">
              {copy.trades.map((trade) => (
                <span key={`${half}-${trade}`} className="flex items-center whitespace-nowrap">
                  <span className="px-5 font-display text-[1.02rem] italic tracking-wide">{trade}</span>
                  <span className="text-[.55rem] text-accent-soft">◆</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
