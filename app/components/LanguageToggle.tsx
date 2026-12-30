"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "./LanguageProvider";
import { MESSAGES } from "../data/messages";
import { LOCALES, LOCALE_COOKIE, localizePath, stripLocale } from "../lib/i18n";
import type { Locale } from "../lib/i18n";

function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export default function LanguageToggle({ onDark = false }: { onDark?: boolean }) {
  const { locale } = useLanguage();
  const pathname = usePathname();
  const basePath = stripLocale(pathname ?? "/");
  const label = MESSAGES[locale].nav.languageLabel;

  return (
    <div className={`inline-flex items-stretch overflow-hidden rounded-full border ${onDark ? "border-paper/40" : "border-ink/25 dark:border-white/30"}`} role="group" aria-label={label}>
      {LOCALES.map((option) => (
        <Link
          className={`px-3 py-2 text-[.68rem] font-extrabold uppercase tracking-widest transition-colors max-[360px]:px-2 ${locale === option ? (onDark ? "bg-paper text-ink" : "bg-coal text-paper dark:bg-paper dark:text-ink") : onDark ? "text-paper/70 hover:text-accent-soft" : "text-ink/60 hover:text-accent dark:text-paper/60 dark:hover:text-accent-soft"}`}
          key={option}
          href={localizePath(option, basePath)}
          hrefLang={option}
          lang={option}
          aria-current={locale === option ? "true" : undefined}
          scroll={false}
          // A prefetch made before the cookie changes could cache the old redirect.
          prefetch={false}
          onClick={(event) => {
            event.stopPropagation();
            rememberLocale(option);
          }}
        >
          {option}
        </Link>
      ))}
    </div>
  );
}
