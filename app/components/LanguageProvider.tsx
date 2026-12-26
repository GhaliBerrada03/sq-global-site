"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "../data/messages";
import { MESSAGES } from "../data/messages";

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = "sq-global-language";

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("fr");
  const pathname = usePathname();

  useEffect(() => {
    const savedLocale = window.localStorage.getItem(STORAGE_KEY);
    if (savedLocale === "fr" || savedLocale === "en") setLocale(savedLocale);
  }, []);

  useEffect(() => {
    const pageMetadata =
      pathname === "/contact"
        ? MESSAGES[locale].metadata.pages.contact
        : pathname === "/expertises"
          ? MESSAGES[locale].metadata.pages.expertises
          : pathname === "/processus"
            ? MESSAGES[locale].metadata.pages.process
            : pathname === "/projets"
              ? MESSAGES[locale].metadata.pages.projects
              : MESSAGES[locale].metadata;
    document.documentElement.lang = locale;
    document.title = pageMetadata.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    description?.setAttribute("content", pageMetadata.description);
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale, pathname]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
