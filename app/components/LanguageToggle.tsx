"use client";

import { useLanguage } from "./LanguageProvider";
import { MESSAGES } from "../data/messages";

export default function LanguageToggle() {
  const { locale, setLocale } = useLanguage();
  const label = MESSAGES[locale].nav.languageLabel;

  return (
    <div className="inline-flex items-stretch border border-ink/25 dark:border-white/30" role="group" aria-label={label}>
      {(["fr", "en"] as const).map((option) => (
        <button
          className={`px-2.5 py-2 text-[.68rem] font-extrabold uppercase tracking-widest transition-colors max-[360px]:px-2 ${locale === option ? "bg-ink text-paper dark:bg-paper dark:text-ink" : "text-ink/60 hover:text-accent dark:text-paper/60 dark:hover:text-accent-soft"}`}
          key={option}
          type="button"
          aria-pressed={locale === option}
          onClick={(event) => {
            event.stopPropagation();
            setLocale(option);
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
