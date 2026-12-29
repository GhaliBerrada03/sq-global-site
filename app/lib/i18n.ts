export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** French is served without a prefix ("/projets"); English lives under "/en". */
export const DEFAULT_LOCALE: Locale = "fr";
export const LOCALE_COOKIE = "sq-global-language";

export function isLocale(value: string | undefined): value is Locale {
  return value === "fr" || value === "en";
}

export function asLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/** "/projets#x" → "/en/projets#x" for English, unchanged for French. */
export function localizePath(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  const hashIndex = path.indexOf("#");
  const pathname = hashIndex === -1 ? path : path.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : path.slice(hashIndex);
  const prefixed = pathname === "/" || pathname === "" ? `/${locale}` : `/${locale}${pathname}`;
  return prefixed + hash;
}

/** "/en/projets" or "/fr/projets" → "/projets"; "/en" → "/". */
export function stripLocale(pathname: string): string {
  const match = pathname.match(/^\/(fr|en)(?=\/|$)/);
  if (!match) return pathname || "/";
  return pathname.slice(match[0].length) || "/";
}
