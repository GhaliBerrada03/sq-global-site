"use client";

import { ArrowIcon } from "./Icons";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

export default function Hero() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].hero;

  return (
    <section
      className="relative grid h-[calc(100svh-86px)] grid-cols-[minmax(0,.92fr)_minmax(0,1.08fr)] items-center gap-[clamp(28px,5vw,88px)] overflow-hidden px-[clamp(28px,6vw,104px)] max-[1100px]:gap-[clamp(24px,4vw,48px)] max-[900px]:h-[calc(100svh-78px)] max-[800px]:grid-cols-1 max-[800px]:grid-rows-[minmax(0,1fr)_minmax(120px,23svh)] max-[800px]:gap-2 max-[800px]:px-5 max-[800px]:pb-[14px] max-[700px]:grid-rows-[minmax(0,1fr)_minmax(90px,19svh)]"
      id="top"
    >
      <div className="relative z-10 flex min-h-0 flex-col justify-center py-[clamp(24px,5vh,64px)] max-[800px]:py-[18px] max-[800px]:pb-4 max-[480px]:pt-3">
        <p className="mb-6 flex w-fit items-center gap-2.5 text-[.7rem] font-bold uppercase tracking-[.17em] text-muted animate-hero-content-in [animation-delay:80ms] motion-reduce:animate-none max-[800px]:mb-3 max-[800px]:text-[.64rem]">
          <span className="h-2 w-2 rounded-full bg-accent" />
          {copy.eyebrow}
        </p>
        <h1 className="mb-6 max-w-[700px] font-display text-[clamp(4rem,6.6vw,7.3rem)] font-semibold normal-case leading-[.94] tracking-[-.065em] animate-hero-content-in [animation-delay:180ms] motion-reduce:animate-none max-[1100px]:text-[clamp(3.4rem,6vw,5.6rem)] max-[800px]:mb-[14px] max-[800px]:text-[clamp(3.2rem,14vw,5rem)] max-[700px]:text-[clamp(2.8rem,12vw,4rem)]">
          <span className="block">{copy.title}</span>
          <span className="block text-accent dark:text-[#d895a0]">{copy.emphasis}</span>
        </h1>
        <p className="max-w-[540px] text-[clamp(1rem,1.3vw,1.2rem)] leading-[1.65] text-muted animate-hero-content-in [animation-delay:320ms] motion-reduce:animate-none dark:text-slate-300 max-[800px]:text-[.92rem] max-[800px]:leading-[1.4] max-[700px]:text-[.84rem]">
          {copy.description}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3 animate-hero-content-in [animation-delay:440ms] motion-reduce:animate-none max-[800px]:mt-4 max-[800px]:gap-2 max-[700px]:mt-2">
          <a className="inline-flex min-h-[50px] items-center justify-center gap-3 rounded-full bg-ink px-6 text-[.82rem] font-bold text-paper shadow-lg shadow-ink/15 transition-all hover:-translate-y-0.5 hover:bg-accent dark:bg-accent max-[800px]:min-h-[42px] max-[800px]:px-4 max-[700px]:min-h-[38px] max-[700px]:text-[.72rem]" href="#contact">
            {copy.startProject} <ArrowIcon size={16} />
          </a>
          <a className="inline-flex min-h-[50px] items-center justify-center gap-3 rounded-full border border-ink/15 bg-white/70 px-6 text-[.82rem] font-bold text-ink transition-all hover:-translate-y-0.5 hover:border-ink/30 hover:bg-white dark:border-white/20 dark:bg-white/5 dark:text-paper dark:hover:bg-white/10 max-[800px]:min-h-[42px] max-[800px]:px-4 max-[700px]:min-h-[38px] max-[700px]:text-[.72rem]" href="#projets">
            {copy.viewProjects}
          </a>
        </div>
      </div>

      <div className="relative h-[min(74svh,680px)] min-h-0 w-full justify-self-end self-center animate-hero-image-in motion-reduce:animate-none max-[800px]:h-auto max-[800px]:justify-self-stretch max-[800px]:self-stretch">
        <div className="absolute -inset-3 rounded-[2.4rem] bg-sand/80 dark:bg-white/[.04] max-[800px]:-inset-1.5" />
        <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-sand shadow-[0_28px_90px_rgba(20,35,58,.18)] dark:shadow-black/30 max-[800px]:rounded-[1.5rem]">
          <img className="h-full w-full object-cover" src="/images/plan-3d.webp" alt={copy.imageAlt} />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-ink/5" />
          <div className="absolute right-5 top-5 rounded-full border border-white/35 bg-ink/35 px-4 py-2 text-[.68rem] font-semibold tracking-wide text-white backdrop-blur-md max-[800px]:right-3 max-[800px]:top-3 max-[800px]:px-3 max-[800px]:py-1.5 max-[700px]:text-[.58rem]">
            SQ GLOBAL <span className="mx-1.5 text-white/60">/</span> MARRAKECH
          </div>
          <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-white/60 bg-paper/95 px-4 py-3 shadow-xl backdrop-blur-md animate-badge motion-reduce:animate-none max-[800px]:bottom-3 max-[800px]:left-3 max-[800px]:gap-2 max-[800px]:rounded-xl max-[800px]:px-3 max-[800px]:py-2">
            <strong className="font-display text-[2rem] font-semibold leading-none tracking-[-.06em] text-accent dark:text-[#a44756] max-[800px]:text-[1.5rem] max-[700px]:text-[1.25rem]">360°</strong>
            <span className="text-[.65rem] font-bold uppercase leading-[1.35] tracking-[.08em] text-ink max-[700px]:text-[.54rem]">{copy.badgeFirst}<br />{copy.badgeSecond}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
