"use client";

import { COMPANY } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

export default function Footer() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].footer;
  const tagline = MESSAGES[locale].hero.tagline;

  return (
    <footer className="border-t-4 border-accent bg-ink-deep text-paper">
      <div className="mx-auto grid max-w-[1500px] items-center gap-8 px-[4.5vw] py-12 md:grid-cols-[auto_1fr_auto] max-[800px]:px-5 max-[480px]:px-4" data-reveal="up">
        <a href="/" aria-label={copy.homeLabel} className="w-fit bg-paper px-3 py-2">
          <img className="h-12 w-auto" src="/images/logo-transparent.png" alt={COMPANY.name} />
        </a>
        <div className="md:pl-6">
          <p className="mb-1.5 font-display text-[1.08rem] italic text-paper/90">{tagline}</p>
          <p className="m-0 text-[.72rem] font-bold uppercase tracking-[.18em] text-paper/55">
            © {new Date().getFullYear()} {COMPANY.name} — {COMPANY.location}
          </p>
        </div>
        <a
          className="inline-flex min-h-11 w-fit items-center border border-paper/40 px-5 text-[.75rem] font-bold uppercase tracking-[.14em] transition-colors hover:border-accent-soft hover:bg-accent hover:text-paper"
          href="#top"
        >
          {copy.backToTop}
        </a>
      </div>
    </footer>
  );
}
