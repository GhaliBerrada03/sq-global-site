"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowIcon } from "./Icons";
import { MESSAGES } from "../data/messages";
import { REACH } from "../data/reach";
import { PROJECTS } from "../data/site";
import { useLanguage } from "./LanguageProvider";

/** Each headline line gets its own voice: italic serif, upright serif, light sans. */
const LINE_STYLES = [
  "font-display italic font-normal text-accent dark:text-accent-soft",
  "font-display font-normal",
  "font-sans font-light tracking-[-.04em]",
];

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

export default function Hero() {
  const { locale, localize } = useLanguage();
  const copy = REACH[locale].hero;
  const trades = MESSAGES[locale].hero.trades;
  const sectionRef = useRef<HTMLElement>(null);
  const figures: [string, string][] = [...copy.figures, [String(PROJECTS.length), copy.stats]];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // The entrance is pure CSS (globals.css, "Hero intro") so it starts on first paint.
      const scroll = { trigger: section, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero-media]", { yPercent: 10, scale: 1.06, ease: "none", scrollTrigger: scroll });
      gsap.to("[data-hero-copy]", { yPercent: -12, autoAlpha: 0, ease: "none", scrollTrigger: { ...scroll, start: "20% top", end: "70% top" } });
    }, section);

    // Pointer: the villa drifts a little against the type.
    let onMove: ((event: PointerEvent) => void) | null = null;
    const media = section.querySelector("[data-hero-drift]");
    if (media && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const x = gsap.quickTo(media, "x", { duration: 1.4, ease: "power3.out" });
      const y = gsap.quickTo(media, "y", { duration: 1.4, ease: "power3.out" });
      onMove = (event) => {
        x((event.clientX / window.innerWidth - 0.5) * -24);
        y((event.clientY / window.innerHeight - 0.5) * -14);
      };
      section.addEventListener("pointermove", onMove);
    }

    return () => {
      if (onMove) section.removeEventListener("pointermove", onMove);
      ctx.revert();
    };
  }, []);

  return (
    <>
      <section ref={sectionRef} id="top" className="relative isolate overflow-hidden bg-paper text-ink transition-colors duration-500 dark:bg-[#050505] dark:text-paper split:h-[100svh] split:min-h-[640px]">
        {/* The villa, unframed, dissolving into the background (ivory by day, night in dark mode). */}
        <div data-hero-media className="hero-media pointer-events-none -z-10 split:absolute split:inset-y-0 split:right-0 split:w-[62vw] stack:relative stack:aspect-[4/5] stack:max-h-[48svh] stack:w-full">
          <div data-hero-drift className="absolute inset-[-3%]">
            <Image
              src="/images/featured-villa-cover.webp"
              alt={copy.image.alt}
              fill
              priority
              sizes="(min-width: 1024px) 62vw, 100vw"
              quality={82}
              className="object-cover object-[50%_35%] dark:[filter:brightness(.86)_saturate(.92)_contrast(1.04)]"
            />
          </div>
        </div>
        {/* Soft burgundy light behind the type. */}
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(40%_45%_at_18%_60%,rgba(212,183,135,.22),transparent_70%)] dark:bg-[radial-gradient(40%_45%_at_18%_60%,rgba(101,28,36,.32),transparent_70%)]" aria-hidden="true" />

        <div className="mx-auto flex h-full max-w-[1500px] flex-col px-[4.5vw] split:pb-9 split:pt-[118px] stack:-mt-[22vw] stack:max-w-[680px] stack:pb-12 max-[800px]:px-5 max-[480px]:px-4">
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

          {/* Bottom bar: figures on the left, the photo's caption on the right. */}
          <div data-hero-fade style={delay(5)} className="mt-10 flex items-end justify-between gap-8">
            <dl className="m-0 flex gap-0">
              {figures.map(([value, label], index) => (
                <div key={label} className={`flex flex-col-reverse gap-1 ${index > 0 ? "border-l border-ink/15 pl-6 dark:border-white/12 max-[480px]:pl-4" : ""} ${index < figures.length - 1 ? "pr-6 max-[480px]:pr-4" : ""}`}>
                  <dt className="max-w-[110px] text-[.68rem] font-semibold uppercase leading-[1.45] tracking-[.16em] text-ink/55 dark:text-paper/45">{label}</dt>
                  <dd className="m-0 text-[1.45rem] font-semibold leading-none tracking-[-.02em]">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="m-0 flex items-center gap-2.5 whitespace-nowrap text-[.68rem] font-semibold uppercase tracking-[.2em] text-ink/60 dark:text-paper/60 stack:hidden">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4fd18b]" aria-hidden="true" />
              {copy.image.caption}
            </p>
          </div>
        </div>

        {/* Side note on the right edge, like the small spec text of a product page. */}
        <p data-hero-fade style={delay(3)} className="absolute right-[3vw] top-[44%] m-0 max-w-[170px] rounded-xl bg-paper/75 px-3.5 py-3 text-right backdrop-blur-md dark:max-w-[150px] dark:bg-transparent dark:p-0 dark:backdrop-blur-none text-[.68rem] font-semibold uppercase leading-[1.9] tracking-[.2em] text-ink/75 dark:text-paper/75 stack:hidden">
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
