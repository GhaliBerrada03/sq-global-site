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
 *  - phones: a bottom action bar (Call · WhatsApp · Quote) that slides away while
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
      <nav
        aria-label={copy.quote}
        className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/10 bg-ink-deep/95 text-paper shadow-[0_-12px_30px_rgba(0,0,0,.25)] transition-transform duration-300 min-[800px]:hidden ${
          barVisible ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <a href={telUrl()} className="flex min-h-[60px] flex-col items-center justify-center gap-1 text-[.62rem] font-bold uppercase tracking-[.14em]">
          <PhoneIcon className={`h-5 w-5 ${ICON}`} />
          {copy.call}
        </a>
        <a href={message} target="_blank" rel="noreferrer" className="flex min-h-[60px] flex-col items-center justify-center gap-1 bg-[#1f8f4e] text-[.62rem] font-bold uppercase tracking-[.14em] text-white">
          <WhatsAppIcon className={`h-5 w-5 ${ICON}`} />
          {copy.whatsapp}
        </a>
        <Link href={localize("/contact")} className="flex min-h-[60px] flex-col items-center justify-center gap-1 bg-accent text-[.62rem] font-bold uppercase tracking-[.14em]">
          <ArrowIcon size={20} />
          {copy.quote}
        </Link>
      </nav>

      <a
        href={message}
        target="_blank"
        rel="noreferrer"
        aria-label={copy.floating}
        className={`group fixed bottom-6 right-6 z-40 flex items-center gap-3 rounded-full bg-[#1f8f4e] p-4 text-white shadow-[0_18px_40px_rgba(13,26,46,.35)] transition-all duration-500 hover:bg-[#187540] max-[799px]:hidden ${
          floatVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-[#1f8f4e]/40 motion-reduce:hidden [animation-duration:2.6s]" aria-hidden="true" />
        <WhatsAppIcon className={`relative h-6 w-6 ${ICON}`} />
        <span className="relative max-w-0 overflow-hidden whitespace-nowrap text-[.74rem] font-bold uppercase tracking-[.12em] transition-[max-width] duration-500 group-hover:max-w-[240px] group-focus-visible:max-w-[240px]">
          {copy.floating}
        </span>
      </a>
    </>
  );
}
