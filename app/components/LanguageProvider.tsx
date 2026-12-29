"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { DEFAULT_LOCALE, localizePath } from "../lib/i18n";
import type { Locale } from "../lib/i18n";

/**
 * The locale comes from the URL segment (/en/… or unprefixed French), so the
 * server renders the right language and there is no flash or client-side
 * metadata swapping. Switching language is a navigation (see LanguageToggle).
 */
const LanguageContext = createContext<Locale>(DEFAULT_LOCALE);

export default function LanguageProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LanguageContext.Provider value={locale}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const locale = useContext(LanguageContext);
  return {
    locale,
    /** Prefix an internal path for the current language: "/projets" → "/en/projets". */
    localize: (path: string) => localizePath(locale, path),
  };
}
