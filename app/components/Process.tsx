"use client";

import { PROCESS } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

function StepIcon({ index }: { index: number }) {
  return (
    <svg
      className="h-7 w-7 transition-transform duration-300 group-hover:scale-110"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {index === 0 && (
        <>
          <rect x="10" y="8" width="28" height="32" rx="3" />
          <path d="M17 16h14M17 22h9M17 31l5-5 4 4 6-8" />
          <circle cx="32" cy="31" r="2" />
        </>
      )}
      {index === 1 && (
        <>
          <rect x="12" y="8" width="24" height="32" rx="3" />
          <path d="M18 16h12M18 22h12M18 28h6" />
          <circle cx="30" cy="31" r="5" />
          <path d="M30 28.5v5M31.8 29.5c-.5-.8-3.5-.8-3.5.5 0 1.5 3.5.7 3.5 2.2 0 1.3-3 1.3-3.7.3" />
        </>
      )}
      {index === 2 && (
        <>
          <path d="M8 40h32M12 40V23h10v17M26 40V15h10v25" />
          <path d="m26 15 5-6 5 6M31 9v14h9M40 23l-4-4m4 4-4 4" />
        </>
      )}
      {index === 3 && (
        <>
          <path d="M8 10h32v23H23l-9 7v-7H8z" />
          <path d="M15 27v-5m7 5v-9m7 9v-6" />
          <path d="m31 16 2 2 4-4" />
        </>
      )}
      {index === 4 && (
        <>
          <path d="m8 16 16-8 16 8-16 8-16-8Z" />
          <path d="M12 19v12l12 7 9-5M36 19v5M12 31l12-7" />
          <circle cx="34" cy="33" r="8" />
          <path d="m30.5 33 2.3 2.3 4.7-5" />
        </>
      )}
    </svg>
  );
}

export default function Process() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].process;

  return (
    <section className="bg-sand px-5 py-24 text-ink dark:bg-[#101722] dark:text-paper sm:px-8 lg:py-32" id="methode">
      <div className="mx-auto max-w-[1380px]">
        <div className="mx-auto mb-14 max-w-[780px] text-center">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-white/70 px-4 py-2 text-[.7rem] font-bold uppercase tracking-[.13em] text-accent dark:border-white/10 dark:bg-white/5">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-[.6rem] text-white">03</span>
            {copy.eyebrow.replace("03 / ", "")}
          </p>
          <h2 className="mb-0 font-display text-[clamp(2.8rem,5vw,5rem)] font-semibold normal-case leading-[1.02] tracking-[-.05em] max-[800px]:text-[clamp(2.5rem,10vw,4rem)]">
            {copy.title}
          </h2>
        </div>

        <ol className="m-0 grid list-none grid-cols-5 gap-4 p-0 max-[1100px]:grid-cols-3 max-[800px]:grid-cols-2 max-[560px]:grid-cols-1">
          {PROCESS.map((_, index) => {
            const [title, description] = copy.steps[index];
            return (
              <li className="group relative min-h-[245px] overflow-hidden rounded-3xl border border-ink/10 bg-white p-6 shadow-[0_8px_24px_rgba(20,35,58,.04)] transition duration-300 hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_18px_40px_rgba(20,35,58,.09)] dark:border-white/10 dark:bg-[#1b293d] max-[1100px]:min-h-[220px] max-[800px]:min-h-0" key={title}>
                  <span className="pointer-events-none absolute right-5 top-2 font-display text-6xl font-semibold leading-none tracking-[-.08em] text-ink/[.035] dark:text-white/[.04]" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                </span>
                  <span className="mb-8 grid h-[58px] w-[58px] place-items-center rounded-2xl bg-accent/10 text-accent transition duration-300 group-hover:-rotate-3 group-hover:bg-accent group-hover:text-white dark:bg-accent/20">
                    <StepIcon index={index} />
                  </span>
                <h3 className="mb-2 text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mb-0 text-sm leading-relaxed text-muted dark:text-slate-300">{description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
