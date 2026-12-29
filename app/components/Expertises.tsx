"use client";

import Image from "next/image";
import Link from "next/link";
import { EXPERTISES } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";
import { ArrowIcon } from "./Icons";

export default function Expertises() {
  const { locale, localize } = useLanguage();
  const copy = MESSAGES[locale].expertise;

  return (
    <section className="mx-auto max-w-[1500px] px-[4.5vw] py-28 text-ink dark:text-paper max-[800px]:px-5 max-[800px]:py-20 max-[480px]:px-4" id="expertises">
      <div className="mb-16 grid items-end gap-8 border-b-2 border-ink pb-10 dark:border-paper/70 lg:grid-cols-[1.2fr_.8fr]" data-reveal="up">
        <div>
          <p className="mb-5 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent dark:text-accent-soft">
            <span className="h-[2px] w-12 bg-accent dark:bg-accent-soft" aria-hidden="true" data-reveal="rule" data-reveal-delay="150" />
            {copy.eyebrow}
          </p>
          <h2 className="mb-0 font-display text-[clamp(2.9rem,5.6vw,5.6rem)] font-normal leading-[1.04]">
            {copy.titleFirst}
            <span className="block italic text-accent dark:text-accent-soft">{copy.titleSecond}</span>
          </h2>
        </div>
        <p className="mb-2 max-w-[420px] justify-self-end font-display text-[1.15rem] italic leading-relaxed text-muted dark:text-paper/70 max-lg:justify-self-start">
          {MESSAGES[locale].hero.tagline}
        </p>
      </div>

      <div>
        {EXPERTISES.map((item, index) => {
          const title = item.title[locale];
          const description = item.description[locale];
          const flipped = index % 2 === 1;
          return (
            <article
              key={item.id}
              className="group grid items-stretch gap-0 border-b border-line py-10 dark:border-white/12 lg:grid-cols-12 lg:py-12 max-[800px]:py-8"
              data-reveal="up"
            >
              <div className={`flex items-start gap-5 lg:col-span-1 ${flipped ? "lg:order-3 lg:justify-end" : ""}`}>
                <span className="font-display text-[clamp(2.6rem,4vw,4rem)] italic leading-none text-accent dark:text-accent-soft">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className={`lg:col-span-6 ${flipped ? "lg:order-2" : ""} max-lg:mt-5`} data-tilt="5">
              <div className="overflow-hidden shadow-[0_24px_60px_rgba(13,26,46,.18)]" data-reveal="clip" data-reveal-delay="120">
                <Image
                  className="aspect-[16/10] h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
                  src={item.image.src}
                  width={item.image.width}
                  height={item.image.height}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  alt=""
                />
              </div>
              </div>
              <div className={`flex flex-col justify-center lg:col-span-5 ${flipped ? "lg:order-1 lg:pr-14" : "lg:pl-14"} max-lg:mt-6`}>
                <h3 className="mb-4 text-[.95rem] font-extrabold uppercase leading-snug tracking-[.14em]">{title}</h3>
                <p className="mb-7 max-w-[460px] font-display text-[1.18rem] leading-[1.65] text-muted dark:text-paper/75">{description}</p>
                <Link
                  className="inline-flex w-fit items-center gap-3 border-b-2 border-accent pb-1.5 text-[.75rem] font-bold uppercase tracking-[.16em] text-accent transition-colors hover:text-ink dark:border-accent-soft dark:text-accent-soft dark:hover:text-paper"
                  href={localize("/projets")}
                  aria-label={`${copy.projectsLink} ${title}`}
                >
                  {copy.discover} <ArrowIcon size={15} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
