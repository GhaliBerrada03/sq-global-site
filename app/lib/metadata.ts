import type { Metadata } from "next";
import { COMPANY, OG_IMAGE } from "../data/site";
import { MESSAGES } from "../data/messages";
import { LOCALES, localizePath } from "./i18n";
import type { Locale } from "./i18n";

export const PAGE_PATHS = {
  home: "/",
  expertises: "/expertises",
  projects: "/projets",
  process: "/processus",
  contact: "/contact",
} as const;

type PageKey = keyof typeof PAGE_PATHS;

const OG_LOCALES: Record<Locale, string> = { fr: "fr_MA", en: "en_US" };

/** hreflang map for one page: { fr: "/projets", en: "/en/projets", "x-default": "/projets" }. */
export function languageAlternates(path: string): Record<string, string> {
  const alternates: Record<string, string> = {};
  for (const locale of LOCALES) alternates[locale] = localizePath(locale, path);
  alternates["x-default"] = localizePath("fr", path);
  return alternates;
}

export function pageMetadata(locale: Locale, page: PageKey): Metadata {
  const { title, description } = MESSAGES[locale].metadata[page];
  const path = PAGE_PATHS[page];
  const url = localizePath(locale, path);
  const image = { url: OG_IMAGE.src, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: COMPANY.name };

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(path),
    },
    openGraph: {
      type: "website",
      siteName: COMPANY.name,
      locale: OG_LOCALES[locale],
      alternateLocale: LOCALES.filter((other) => other !== locale).map((other) => OG_LOCALES[other]),
      url,
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
