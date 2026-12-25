"use client";

import { useLanguage } from "./LanguageProvider";
import { MESSAGES } from "../data/messages";

export default function LanguageToggle() {
  const { locale, setLocale } = useLanguage();
  const label = MESSAGES[locale].nav.languageLabel;

  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-white/15 p-1" role="group" aria-label={label}>
      {(["fr", "en"] as const).map((option) => (
        <button
          className={`rounded-full px-2.5 py-1.5 text-[.68rem] font-extrabold uppercase tracking-wide max-[360px]:px-1.5 ${locale === option ? "bg-paper text-ink" : "text-white/65 hover:bg-white/10 hover:text-white"}`}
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
