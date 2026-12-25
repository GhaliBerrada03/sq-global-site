"use client";

import { PROCESS } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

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

        <ol className="m-0 grid list-none grid-cols-5 gap-4 p-0 max-[1100px]:grid-cols-3 max-[800px]:grid-cols-1">
          {PROCESS.map((_, index) => {
            const [title, description] = copy.steps[index];
            return (
              <li className="group min-h-[245px] rounded-3xl border border-ink/10 bg-white p-6 shadow-[0_8px_24px_rgba(20,35,58,.04)] transition duration-300 hover:-translate-y-1 hover:border-accent/30 hover:shadow-[0_18px_40px_rgba(20,35,58,.09)] dark:border-white/10 dark:bg-[#1b293d] max-[1100px]:min-h-[220px] max-[800px]:min-h-0" key={title}>
                <span className="mb-10 grid h-11 w-11 place-items-center rounded-full bg-accent/10 text-sm font-bold text-accent transition-colors group-hover:bg-accent group-hover:text-white dark:bg-accent/20">
                  {String(index + 1).padStart(2, "0")}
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
