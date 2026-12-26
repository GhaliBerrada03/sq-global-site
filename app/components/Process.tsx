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
    <section className="px-5 py-28 text-ink dark:text-paper sm:px-8 lg:py-32 max-[800px]:py-20" id="methode">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-20 max-w-[900px] max-[800px]:mb-14" data-reveal="up">
          <p className="mb-5 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent dark:text-accent-soft">
            <span className="h-[2px] w-12 bg-accent dark:bg-accent-soft" aria-hidden="true" data-reveal="rule" data-reveal-delay="150" />
            {copy.eyebrow}
          </p>
          <h2 className="mb-0 font-display text-[clamp(2.9rem,5.6vw,5.6rem)] font-normal leading-[1.04]">
            {copy.title}
          </h2>
        </div>

        <ol className="relative m-0 grid list-none grid-cols-5 gap-8 p-0 max-[1100px]:grid-cols-3 max-[800px]:grid-cols-2 max-[560px]:grid-cols-1 max-[560px]:gap-0">
          <span className="pointer-events-none absolute left-0 right-0 top-[27px] h-[2px] bg-accent/50 max-[1100px]:hidden" aria-hidden="true" data-reveal="rule" data-reveal-delay="200" />
          <span className="pointer-events-none absolute bottom-0 left-[27px] top-0 hidden w-[2px] bg-accent/50 max-[560px]:block" aria-hidden="true" data-reveal="rule-y" data-reveal-delay="200" />
          {PROCESS.map((_, index) => {
            const [title, description] = copy.steps[index];
            return (
              <li className="group relative max-[560px]:pb-10 max-[560px]:pl-20" key={title} data-reveal="up" data-reveal-delay={index * 130}>
                <span className="relative z-10 mb-7 grid h-[54px] w-[54px] place-items-center border-2 border-accent bg-paper text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-paper dark:bg-ink-deep dark:text-accent-soft dark:group-hover:bg-accent max-[560px]:absolute max-[560px]:left-0 max-[560px]:top-0 max-[560px]:mb-0">
                  <StepIcon index={index} />
                </span>
                <p className="mb-2 font-display text-[1.6rem] italic leading-none text-accent dark:text-accent-soft">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mb-2.5 text-[.88rem] font-extrabold uppercase tracking-[.12em]">{title}</h3>
                <p className="mb-0 max-w-[260px] text-[.92rem] leading-relaxed text-muted dark:text-paper/70">{description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
