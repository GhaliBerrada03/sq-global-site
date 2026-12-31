"use client";

import Link from "next/link";
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from "./Icons";
import { REACH } from "../data/reach";
import { telUrl, whatsappUrl } from "../lib/contact";
import { useLanguage } from "./LanguageProvider";

const ICON = "fill-none stroke-current [stroke-width:1.8]";

/** Compact closing call-to-action for the home page; the full details live on /contact. */
export default function ContactBand() {
  const { locale, localize } = useLanguage();
  const copy = REACH[locale].band;

  return (
    <section id="contact" className="relative overflow-hidden bg-gradient-to-br from-coal via-ink-deep to-accent-deep px-[4.5vw] py-24 text-paper max-[800px]:px-5 max-[800px]:py-16">
      <span className="pointer-events-none absolute -right-6 -top-6 select-none font-display text-[15rem] italic leading-none text-paper/[.05] max-[800px]:text-[8rem]" aria-hidden="true">
        SQ
      </span>
      <div className="relative mx-auto flex max-w-[1500px] flex-wrap items-end justify-between gap-10" data-reveal="up">
        <div className="max-w-[720px]">
          <p className="mb-5 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent-soft">
            {copy.eyebrow}
          </p>
          <h2 className="mb-5 font-display text-[clamp(2rem,3.4vw,3.3rem)] font-normal leading-[1.02]">
            {copy.titleFirst}
            <span className="block italic text-accent-soft">{copy.titleSecond}</span>
          </h2>
          <p className="m-0 max-w-[560px] text-[1.02rem] leading-[1.75] text-paper/75">{copy.text}</p>
        </div>
        <div className="flex flex-wrap gap-3 max-[560px]:w-full max-[560px]:flex-col">
          <Link href={localize("/contact")} className="group inline-flex min-h-[56px] items-center justify-between gap-4 rounded-full bg-paper py-1.5 pl-7 pr-1.5 text-[.8rem] font-bold uppercase tracking-[.14em] text-ink transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(212,183,135,.25)]">
            {copy.quote}
            <span className="grid h-[44px] w-[44px] place-items-center rounded-full bg-accent text-paper transition-transform duration-300 group-hover:-rotate-45"><ArrowIcon size={16} /></span>
          </Link>
          <a href={whatsappUrl(REACH[locale].quick.whatsappMessage)} target="_blank" rel="noreferrer" className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-full bg-[#1f8f4e] px-7 text-[.8rem] font-bold uppercase tracking-[.14em] text-white transition-colors hover:bg-[#187540]">
            <WhatsAppIcon className={`h-5 w-5 ${ICON}`} /> {copy.whatsapp}
          </a>
          <a href={telUrl()} className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-full border border-paper/45 px-7 text-[.8rem] font-bold uppercase tracking-[.14em] transition-colors hover:border-paper hover:bg-paper/10">
            <PhoneIcon className={`h-5 w-5 ${ICON}`} /> {copy.call}
          </a>
        </div>
      </div>
    </section>
  );
}
