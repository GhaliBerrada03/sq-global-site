"use client";

import { EXPERTISES } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";
import { ArrowIcon } from "./Icons";

export default function Expertises() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].expertise;

  return (
    <section className="mx-auto max-w-[1500px] px-[4.5vw] py-28 text-ink dark:text-paper max-[800px]:px-5 max-[800px]:py-20 max-[480px]:px-4" id="expertises">
      <div className="mb-12 max-w-[980px]">
        <p className="mb-4 text-[.72rem] font-extrabold uppercase leading-tight tracking-[.15em] text-accent">{copy.eyebrow}</p>
        <h2 className="mb-0 font-display text-[clamp(3.7rem,6.3vw,7.2rem)] font-semibold normal-case leading-[.98] tracking-[-.045em] max-[800px]:text-[clamp(3.2rem,13vw,5.2rem)] max-[480px]:text-[clamp(2.75rem,14vw,4.2rem)]">
          {copy.titleFirst}<br />{copy.titleSecond}
        </h2>
      </div>
      <div className="grid grid-cols-6 gap-4 max-[1100px]:grid-cols-6 max-[800px]:grid-cols-2 max-[560px]:grid-cols-1">
        {EXPERTISES.map((item, index) => {
          const [title, description] = copy.cards[index];
          return (
            <article
              className={`col-span-2 overflow-hidden rounded-2xl border border-ink/10 bg-white transition duration-200 hover:-translate-y-1.5 hover:border-accent/40 hover:shadow-[0_18px_45px_rgba(20,35,58,.10)] dark:border-white/10 dark:bg-[#1b293d] max-[1100px]:col-span-3 max-[800px]:col-span-1 ${index === 3 ? "col-start-2 max-[1100px]:col-start-auto max-[800px]:col-start-auto" : ""} ${index === 4 ? "col-start-4 max-[1100px]:col-start-auto max-[800px]:col-start-auto" : ""} ${index === 4 ? "max-[1100px]:col-start-3 max-[800px]:col-start-auto" : ""}`}
              key={item.title}
            >
              <div className="relative h-[220px] overflow-hidden max-[800px]:h-[240px] max-[480px]:h-[210px]">
                <img className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.035]" src={item.image} alt="" loading="lazy" />
                <span className="absolute left-3 top-3 grid h-[38px] w-[38px] place-items-center rounded-full bg-paper text-[.68rem] font-extrabold text-accent">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="flex min-h-[230px] flex-col p-[26px] max-[800px]:min-h-[190px]">
                <h3 className="mb-3 text-xl font-semibold tracking-tight">{title}</h3>
                <p className="text-[.92rem] text-muted dark:text-slate-300">{description}</p>
                <a className="mt-auto flex items-center gap-2 text-[.78rem] font-extrabold uppercase tracking-[.06em]" href="#projets" aria-label={`${copy.projectsLink} ${title}`}>
                  {copy.discover} <ArrowIcon size={16} />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
