import type { MetadataRoute } from "next";
import { LOCALES, localizePath } from "./lib/i18n";
import { PAGE_PATHS, languageAlternates } from "./lib/metadata";
import { SITE_URL } from "./lib/site-url";

const absolute = (path: string) => new URL(path, SITE_URL).toString();

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(PAGE_PATHS).flatMap((path) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([locale, href]) => [locale, absolute(href)]),
    );
    return LOCALES.map((locale) => ({
      url: absolute(localizePath(locale, path)),
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.7,
      alternates: { languages },
    }));
  });
}
