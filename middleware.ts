import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, stripLocale } from "./app/lib/i18n";

/**
 * URL scheme:
 *   /…      French (default, no prefix) — internally rewritten to /fr/…
 *   /en/…   English
 *   /fr/…   redirected to the unprefixed URL so French has one canonical address
 *
 * A visitor who picked English (cookie) and lands on an unprefixed URL is sent
 * to the English version. Crawlers carry no cookie, so they always see both
 * versions at their own stable URLs.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    return NextResponse.next();
  }

  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const url = request.nextUrl.clone();
    url.pathname = stripLocale(pathname);
    return NextResponse.redirect(url, 308);
  }

  if (request.cookies.get(LOCALE_COOKIE)?.value === "en") {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
    return NextResponse.redirect(url, 307);
  }

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip Next internals, static files (anything with a dot) and metadata routes.
  matcher: ["/((?!_next/|api/|images/|videos/|.*\\..*).*)"],
};
