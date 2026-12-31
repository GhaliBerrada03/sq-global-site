"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from "./Icons";
import { REACH } from "../data/reach";
import { stripLocale } from "../lib/i18n";
import { telUrl, whatsappUrl } from "../lib/contact";
import { useLanguage } from "./LanguageProvider";

const ICON = "fill-none stroke-current [stroke-width:1.8]";

/**
 * Always-available ways to reach out:
 *  - phones: a floating dock (Call · WhatsApp · Quote) that slides away while
 *    scrolling down and returns when scrolling up or at the end of the page;
 *  - larger screens: a floating WhatsApp button once the visitor leaves the hero.
 * Hidden on /contact, which already puts every channel up front.
 */
export default function QuickActions() {
  const { locale, localize } = useLanguage();
  const copy = REACH[locale].quick;
  const pathname = stripLocale(usePathname() ?? "/");
  const [barVisible, setBarVisible] = useState(true);
  const [floatVisible, setFloatVisible] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 80;
      if (Math.abs(y - last) > 6) {
        setBarVisible(y < last || y < 120 || atEnd);
        last = y;
      }
      setFloatVisible(y > window.innerHeight * 0.6);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname === "/contact") return null;
  const message = whatsappUrl(copy.whatsappMessage);

  return (
    <>
      {/* Phones: a floating glass dock with three rounded actions, lifted off the screen edge. */}
      <nav
        aria-label={copy.quote}
        className={`fixed inset-x-3 bottom-3 z-40 grid grid-cols-[auto_1fr_1fr] gap-1.5 rounded-full border border-white/10 bg-[#0e0e0e]/90 p-1.5 text-paper shadow-[0_18px_44px_rgba(0,0,0,.4)] backdrop-blur-xl transition-[transform,opacity] duration-300 min-[800px]:hidden ${
          barVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[calc(100%+24px)] opacity-0"
        }`}
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <a href={telUrl()} aria-label={copy.call} className="flex h-12 items-center justify-center gap-2 rounded-full px-4 text-[.68rem] font-bold uppercase tracking-[.12em] max-[380px]:tracking-[.06em] transition-colors hover:bg-white/10">
          <PhoneIcon className={`h-[18px] w-[18px] ${ICON}`} />
          <span className="max-[359px]:sr-only">{copy.call}</span>
        </a>
        <a href={message} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#1f8f4e] text-[.68rem] font-bold uppercase tracking-[.12em] max-[380px]:tracking-[.06em] text-white">
          <WhatsAppIcon className="h-[18px] w-[18px]" />
          {copy.whatsapp}
        </a>
        <Link href={localize("/contact")} className="flex h-12 items-center justify-center gap-2 rounded-full bg-accent pl-4 pr-1.5 text-[.68rem] font-bold uppercase tracking-[.12em] max-[380px]:tracking-[.06em]">
          {copy.quote}
          <span className="ml-auto grid h-9 w-9 place-items-center rounded-full bg-paper text-accent">
            <ArrowIcon size={14} />
          </span>
        </Link>
      </nav>

      <a
        href={message}
        target="_blank"
        rel="noreferrer"
        aria-label={copy.floating}
        className={`group fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-full bg-[#1f8f4e] p-4 text-white shadow-[0_18px_40px_rgba(0,0,0,.35)] transition-all duration-500 hover:bg-[#187540] max-[799px]:hidden ${
          floatVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-[#1f8f4e]/40 motion-reduce:hidden [animation-duration:2.6s]" aria-hidden="true" />
        <WhatsAppIcon className="relative h-6 w-6" />
        <span className="relative max-w-0 overflow-hidden whitespace-nowrap text-[.74rem] font-bold uppercase tracking-[.12em] transition-[max-width] duration-500 group-hover:max-w-[240px] group-focus-visible:max-w-[240px]">
          {copy.floating}
        </span>
      </a>
    </>
  );
}
