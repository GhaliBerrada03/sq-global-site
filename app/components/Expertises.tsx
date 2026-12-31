"use client";

import Image from "next/image";
import Link from "next/link";
import { EXPERTISES } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";
import { ArrowIcon } from "./Icons";

/**
 * All five expertises fit in one view: a row of cards on desktop, a grid on
 * tablets and a swipeable row on phones, so nobody has to scroll through them.
 */
export default function Expertises() {
  const { locale, localize } = useLanguage();
  const copy = MESSAGES[locale].expertise;

  return (
    <section className="border-y border-line text-ink dark:border-white/[.06] dark:bg-night dark:text-paper" id="expertises">
      <div className="mx-auto max-w-[1500px] px-[4.5vw] py-24 max-[800px]:px-5 max-[800px]:py-16 max-[480px]:px-4">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 max-[800px]:mb-8" data-reveal="up">
        <div>
          <p className="mb-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent dark:text-accent-soft">
            {copy.eyebrow}
          </p>
          <h2 className="m-0 font-display text-[clamp(2rem,3.4vw,3.3rem)] font-normal leading-[1.1]">
            {copy.titleFirst} <span className="italic text-accent dark:text-accent-soft">{copy.titleSecond}</span>
          </h2>
        </div>
        <p className="m-0 max-w-[380px] font-display text-[1.05rem] italic leading-relaxed text-muted dark:text-paper/70">
          {MESSAGES[locale].hero.tagline}
        </p>
      </div>

      <div className="grid grid-cols-5 gap-5 max-[1279px]:grid-cols-3 max-[800px]:-mx-5 max-[800px]:flex max-[800px]:snap-x max-[800px]:snap-mandatory max-[800px]:scroll-px-5 max-[800px]:gap-4 max-[800px]:overflow-x-auto max-[800px]:px-5 max-[800px]:pb-3 max-[800px]:[scrollbar-width:none] max-[480px]:-mx-4 max-[480px]:px-4 max-[480px]:scroll-px-4">
        {EXPERTISES.map((item, index) => {
          const title = item.title[locale];
          return (
            <div
              key={item.id}
              id={item.id}
              className="flex scroll-mt-28 max-[800px]:w-[78vw] max-[800px]:max-w-[320px] max-[800px]:shrink-0 max-[800px]:snap-start"
              data-reveal="up"
              data-reveal-delay={index * 80}
            >
            <Link
              href={localize("/projets")}
              aria-label={`${copy.projectsLink} ${title}`}
              className="group flex w-full flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_14px_40px_rgba(0,0,0,.08)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(0,0,0,.16)] dark:bg-[#1a1a1a] dark:ring-1 dark:ring-white/[.06]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06] motion-reduce:transition-none"
                  src={item.image.src}
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(min-width: 1280px) 280px, (min-width: 801px) 33vw, 78vw"
                  alt=""
                />
                <span className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-paper/90 font-display text-[.95rem] italic text-accent backdrop-blur-sm">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="mb-2.5 text-[.8rem] font-extrabold uppercase leading-snug tracking-[.12em]">{title}</h3>
                <p className="mb-5 line-clamp-3 text-[.88rem] leading-[1.6] text-muted dark:text-paper/70">{item.description[locale]}</p>
                <span className="mt-auto inline-flex items-center gap-2 text-[.7rem] font-bold uppercase tracking-[.16em] text-accent dark:text-accent-soft">
                  {copy.discover}
                  <span className="transition-transform group-hover:translate-x-1"><ArrowIcon size={14} /></span>
                </span>
              </div>
            </Link>
            </div>
          );
        })}
      </div>

      {/* Who it's for: makes clear the range goes well beyond villas. */}
      <div className="mt-14 border-t border-line pt-10 dark:border-white/10 max-[800px]:mt-10 max-[800px]:pt-8" data-reveal="up">
        <p className="mb-6 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent dark:text-accent-soft">{copy.audienceTitle}</p>
        <ul className="m-0 grid list-none grid-cols-3 gap-8 p-0 max-[900px]:grid-cols-1 max-[900px]:gap-5">
          {copy.audiences.map((item, index) => (
            <li key={item.title} className="flex gap-4">
              <span className="font-display text-[1.6rem] italic leading-none text-accent/70 dark:text-accent-soft/70">{String.fromCharCode(65 + index)}</span>
              <div>
                <h3 className="mb-1.5 font-display text-[1.3rem] font-normal leading-tight">{item.title}</h3>
                <p className="m-0 text-[.92rem] leading-[1.65] text-muted dark:text-paper/65">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      </div>
    </section>
  );
}
