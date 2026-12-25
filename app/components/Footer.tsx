"use client";

import { COMPANY } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

export default function Footer() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].footer;

  return (
    <footer className="border-t border-ink/10 bg-white/70 px-5 py-3 text-xs text-ink/65 dark:border-white/10 dark:bg-[#0a1018] dark:text-slate-300 sm:px-8">
      <div className="mx-auto flex min-h-11 max-w-[1380px] items-center justify-between gap-4 max-[560px]:flex-wrap">
        <a href="/" aria-label={copy.homeLabel}>
          <img className="h-9 w-auto dark:brightness-0 dark:invert" src="/images/logo-transparent.png" alt={COMPANY.name} />
        </a>
        <p className="m-0 max-[560px]:order-3 max-[560px]:w-full max-[560px]:border-t max-[560px]:border-ink/10 max-[560px]:pt-2 dark:max-[560px]:border-white/10">
          © {new Date().getFullYear()} {COMPANY.name}
        </p>
        <a className="rounded-full px-3 py-2 font-semibold transition-colors hover:bg-sand hover:text-ink" href="#top">{copy.backToTop}</a>
      </div>
    </footer>
  );
}
