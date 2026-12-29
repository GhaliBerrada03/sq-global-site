"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowIcon, CheckIcon, PhoneIcon } from "./Icons";
import { MESSAGES } from "../data/messages";
import { REACH } from "../data/reach";
import { PROJECTS } from "../data/site";
import { PRIMARY_PHONE, telUrl } from "../lib/contact";
import { useLanguage } from "./LanguageProvider";
import HeroTimelapse from "./HeroTimelapse";

const ICON = "fill-none stroke-current [stroke-width:1.8]";

export default function Hero() {
  const { locale, localize } = useLanguage();
  const copy = REACH[locale].hero;
  const trades = MESSAGES[locale].hero.trades;
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      // The entrance itself is pure CSS (globals.css, "Hero intro") so it starts on first paint.

      // Scroll: the villa comes toward the viewer while the copy steps back.
      const scroll = { trigger: section, start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-villa-scroll]", { scale: 1.08, yPercent: -8, ease: "none", scrollTrigger: scroll });
      gsap.to("[data-slab]", { yPercent: 14, ease: "none", scrollTrigger: scroll });
      gsap.to("[data-hero-copy]", { yPercent: -14, autoAlpha: 0, ease: "none", scrollTrigger: { ...scroll, start: "10% top", end: "70% top" } });
    }, section);

    // Pointer depth: slab, villa and proofs move at different rates, the villa turns slightly.
    let onMove: ((event: PointerEvent) => void) | null = null;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const q = (selector: string, prop: string) => {
        const el = section.querySelector(selector);
        return el ? gsap.quickTo(el, prop, { duration: 1.1, ease: "power3.out" }) : () => {};
      };
      const slabX = q("[data-slab-pointer]", "x");
      const villaX = q("[data-villa-pointer]", "x");
      const villaY = q("[data-villa-pointer]", "y");
      const villaTurn = q("[data-villa-pointer]", "rotationY");
      gsap.set("[data-villa-pointer]", { transformPerspective: 1400 });
      onMove = (event) => {
        const x = event.clientX / window.innerWidth - 0.5;
        const y = event.clientY / window.innerHeight - 0.5;
        slabX(x * 14);
        villaX(x * -22);
        villaY(y * -12);
        villaTurn(x * 7);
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
      <section ref={sectionRef} id="top" className="relative overflow-hidden bg-ink-deep text-paper">
        <div className="blueprint pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto grid min-h-[100svh] max-w-[1500px] grid-cols-[.92fr_1.08fr] items-center gap-6 px-[4.5vw] pb-12 pt-[110px] max-[1023px]:grid-cols-1 max-[1023px]:gap-2 max-[1023px]:pt-[92px] max-[800px]:px-5 max-[480px]:px-4">
          {/* Copy: one promise, one reassurance, one main action */}
          <div data-hero-copy className="relative z-10 max-[1023px]:order-2">
            <p data-hero-fade style={{ "--i": 0 } as React.CSSProperties} className="mb-6 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent-soft max-[480px]:mb-4">
              <span className="h-[2px] w-10 bg-accent-soft" aria-hidden="true" />
              {copy.eyebrow}
            </p>
            <h1 className="mb-6 font-display text-[clamp(3.1rem,5.6vw,6rem)] font-normal leading-[1] tracking-[-.015em] [perspective:800px] max-[480px]:text-[clamp(2.5rem,11.5vw,3.2rem)]">
              <span className="block overflow-hidden pb-[.08em]">
                <span data-hero-line className="block origin-bottom">{copy.titleFirst}</span>
              </span>
              <span className="hero-line-2 block overflow-hidden pb-[.1em]">
                <span data-hero-line className="block origin-bottom italic text-accent-soft">{copy.titleSecond}</span>
              </span>
            </h1>
            <p className="mb-9 max-w-[500px] text-[clamp(1rem,1.2vw,1.1rem)] leading-[1.75] text-paper/75">
              {copy.description}
            </p>

            <div data-hero-fade style={{ "--i": 2 } as React.CSSProperties} className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <div className="max-[480px]:w-full">
                <Link
                  href={localize("/contact")}
                  className="group inline-flex min-h-[58px] items-center justify-center gap-3 bg-accent px-8 text-[.82rem] font-bold uppercase tracking-[.14em] text-paper shadow-[0_18px_40px_rgba(101,28,36,.45)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#7a2530] max-[480px]:w-full"
                >
                  {copy.quote}
                  <span className="transition-transform group-hover:translate-x-1"><ArrowIcon size={16} /></span>
                </Link>
                <p className="m-0 mt-2.5 flex items-center gap-1.5 text-[.72rem] text-paper/55 max-[480px]:justify-center">
                  <CheckIcon className={`h-3.5 w-3.5 text-accent-soft ${ICON}`} />
                  {copy.reassurance}
                </p>
              </div>
              <a href="#chantier" className="group mb-7 inline-flex items-center gap-3 text-[.78rem] font-bold uppercase tracking-[.14em] text-paper/85 transition-colors hover:text-paper max-[480px]:mb-0">
                <span className="relative grid h-11 w-11 place-items-center rounded-full border border-paper/35 transition-colors group-hover:border-accent-soft">
                  <span className="ml-0.5 h-0 w-0 border-y-[6px] border-l-[9px] border-y-transparent border-l-current" aria-hidden="true" />
                </span>
                {copy.watch}
              </a>
            </div>

            <ul data-hero-fade style={{ "--i": 3 } as React.CSSProperties} className="m-0 mt-7 flex list-none flex-col gap-2 p-0 text-[.85rem] text-paper/75 min-[1024px]:flex-row min-[1024px]:flex-wrap min-[1024px]:gap-x-6">
              {copy.proofs.map(([title]) => (
                <li key={title} className="flex items-center gap-2.5">
                  <CheckIcon className={`h-4 w-4 text-accent-soft ${ICON}`} />
                  {title}
                </li>
              ))}
            </ul>

            <p data-hero-fade style={{ "--i": 4 } as React.CSSProperties} className="m-0 mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[.8rem] text-paper/60 max-[480px]:mt-8">
              <a href={telUrl()} className="inline-flex items-center gap-2 text-paper/85 transition-colors hover:text-accent-soft">
                <PhoneIcon className={`h-4 w-4 ${ICON}`} />
                {copy.callLabel} <span className="font-display text-[1.05rem]">{PRIMARY_PHONE}</span>
              </a>
              <span aria-hidden="true">·</span>
              <span><span className="font-display text-[1.05rem] italic text-paper">{PROJECTS.length}</span> {copy.stats}</span>
            </p>
          </div>

          {/* Visual: the villa breaks out of a diagonal slab */}
          <div className="relative h-[min(76vh,700px)] max-[1023px]:order-1 max-[1023px]:h-[min(64vw,460px)] max-[560px]:h-[370px]">
            <div data-slab-pointer className="absolute inset-y-[4%] left-[18%] right-[-6%] max-[1023px]:left-[10%] max-[1023px]:right-[-10%]">
              <div
                data-slab
                className="absolute inset-0 bg-gradient-to-br from-accent via-accent-deep to-[#2a0d12]"
                style={{ clipPath: "polygon(22% 0%, 100% 0%, 78% 100%, 0% 100%)" }}
              >
                <div className="blueprint absolute inset-0 opacity-40 mix-blend-soft-light" aria-hidden="true" />
                <span className="absolute -bottom-10 right-[18%] select-none font-display text-[16rem] italic leading-none text-paper/[.07] max-[1023px]:text-[9rem]" aria-hidden="true">SQ</span>
              </div>
            </div>

            <div data-villa-scroll className="absolute inset-0 flex items-center justify-center">
              <div data-villa-pointer className="flex w-full justify-center">
                <div data-villa-float className="flex w-full justify-center">
                  <HeroTimelapse />
                </div>
              </div>
            </div>

            {/* Rotating badge */}
            <div data-badge className="absolute right-[1%] top-[2%] grid h-[118px] w-[118px] place-items-center rounded-full bg-paper text-ink shadow-[0_20px_40px_rgba(0,0,0,.4)] max-[1023px]:right-0 max-[1023px]:top-0 max-[1023px]:h-[84px] max-[1023px]:w-[84px]">
              <svg className="absolute inset-0 h-full w-full animate-[spin_22s_linear_infinite] motion-reduce:animate-none" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
                </defs>
                <text className="fill-current text-[8.6px] font-bold uppercase tracking-[.2em]">
                  <textPath href="#badge-circle" textLength="226" lengthAdjust="spacing">{copy.badge}</textPath>
                </text>
              </svg>
              <span className="grid h-[46%] w-[46%] place-items-center rounded-full bg-accent font-display text-[1.5rem] italic text-paper max-[1023px]:text-[1.05rem]">SQ</span>
            </div>
          </div>
        </div>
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
