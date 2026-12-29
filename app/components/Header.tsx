"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from "./Icons";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "./LanguageProvider";
import { MESSAGES } from "../data/messages";
import { REACH } from "../data/reach";
import { COMPANY } from "../data/site";
import { stripLocale } from "../lib/i18n";
import { PRIMARY_PHONE, telUrl, whatsappUrl } from "../lib/contact";

const ICON = "fill-none stroke-current [stroke-width:1.8]";

/**
 * Floating glass navbar. `overlay`: it floats transparently over the dark home
 * hero and turns solid on scroll; elsewhere it is solid from the start.
 * Contact is always one tap away: phone number + quote on desktop,
 * call button + full-screen menu with WhatsApp/call on mobile.
 */
export default function Header({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { locale, localize } = useLanguage();
  const pathname = stripLocale(usePathname() ?? "/");
  const nav = MESSAGES[locale].nav;
  const copy = REACH[locale].nav;
  const links = [
    { path: "/expertises", label: copy.links.expertise },
    { path: "/projets", label: copy.links.projects },
    { path: "/processus", label: copy.links.process },
    { path: "/contact", label: copy.links.contact },
  ];

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Full-screen menu: lock page scroll, close on Escape and on navigation.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  useEffect(() => setOpen(false), [pathname]);

  const onDark = overlay && !scrolled;

  return (
    <header className={`${overlay ? "fixed" : "sticky"} inset-x-0 top-0 z-50 px-3 pt-3 max-[800px]:px-2 max-[800px]:pt-2`}>
      <div
        className={`mx-auto flex max-w-[1500px] items-center gap-4 border px-5 transition-[height,background-color,border-color,box-shadow] duration-500 max-[800px]:px-3 ${
          scrolled ? "h-[60px]" : "h-[70px] max-[800px]:h-[60px]"
        } ${
          onDark
            ? "border-white/15 bg-ink-deep/35 text-paper"
            : "border-line bg-paper/95 text-ink shadow-[0_14px_40px_rgba(13,26,46,.12)] dark:border-white/10 dark:bg-ink-deep/95 dark:text-paper"
        }`}
      >
        <Link href={localize("/")} className="relative shrink-0" aria-label={nav.logoLabel}>
          {/* Transparent logo marks: ivory/rose on dark grounds, navy/burgundy on light. */}
          <Image
            className={`h-9 w-auto max-[800px]:h-7 ${onDark ? "block" : "hidden dark:block"}`}
            src={COMPANY.mark.onDark.src}
            width={COMPANY.mark.onDark.width}
            height={COMPANY.mark.onDark.height}
            sizes="170px"
            alt={COMPANY.name}
            priority
          />
          <Image
            className={`h-9 w-auto max-[800px]:h-7 ${onDark ? "hidden" : "block dark:hidden"}`}
            src={COMPANY.mark.onLight.src}
            width={COMPANY.mark.onLight.width}
            height={COMPANY.mark.onLight.height}
            sizes="170px"
            alt={COMPANY.name}
            priority
          />
        </Link>

        <nav className="flex flex-1 justify-center gap-8 max-[1100px]:hidden" aria-label={nav.mainLabel}>
          {links.map(({ path, label }) => {
            const current = pathname === path;
            return (
              <Link
                key={path}
                href={localize(path)}
                aria-current={current ? "page" : undefined}
                className="group relative py-2 text-[.74rem] font-bold uppercase tracking-[.16em] opacity-85 transition-opacity hover:opacity-100"
              >
                {label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left transition-transform duration-300 ${
                    onDark ? "bg-accent-soft" : "bg-accent dark:bg-accent-soft"
                  } ${current ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2.5 min-[1101px]:ml-0">
          <a
            href={telUrl()}
            className="inline-flex items-center gap-2 px-2 text-[.8rem] font-bold tracking-wide opacity-90 transition-opacity hover:opacity-100 max-[1279px]:hidden"
          >
            <PhoneIcon className={`h-4 w-4 ${ICON}`} />
            {PRIMARY_PHONE}
          </a>
          <div className="flex items-center gap-2 max-[1100px]:hidden">
            <LanguageToggle onDark={onDark} />
            <ThemeToggle onDark={onDark} />
          </div>
          <Link
            href={localize("/contact")}
            className="inline-flex min-h-11 items-center gap-2 bg-accent px-5 text-[.72rem] font-bold uppercase tracking-[.14em] text-paper transition-colors hover:bg-ink max-[640px]:hidden dark:hover:bg-paper dark:hover:text-ink"
          >
            {copy.quote} <ArrowIcon size={14} />
          </Link>
          <a
            href={telUrl()}
            aria-label={`${copy.call} ${PRIMARY_PHONE}`}
            className={`grid h-11 w-11 place-items-center border min-[1101px]:hidden ${onDark ? "border-paper/40" : "border-ink/20 dark:border-white/25"}`}
          >
            <PhoneIcon className={`h-[18px] w-[18px] ${ICON}`} />
          </a>
          <button
            type="button"
            className={`flex h-11 w-11 flex-col items-center justify-center gap-[6px] border min-[1101px]:hidden ${onDark ? "border-paper/40" : "border-ink/20 dark:border-white/25"}`}
            aria-label={nav.openMenu}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
          >
            <span className="h-[2px] w-5 bg-current" />
            <span className="h-[2px] w-5 bg-accent dark:bg-accent-soft" />
          </button>
        </div>
      </div>

      {/* Full-screen mobile menu */}
      <div
        id="site-menu"
        className={`fixed inset-0 z-[70] flex flex-col bg-ink-deep text-paper transition-[opacity,visibility] duration-300 min-[1101px]:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={copy.menuTitle}
      >
        <div className="blueprint pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="relative flex h-[76px] items-center justify-between px-5">
          <Image className="h-7 w-auto" src={COMPANY.mark.onDark.src} width={COMPANY.mark.onDark.width} height={COMPANY.mark.onDark.height} sizes="140px" alt={COMPANY.name} />
          <button
            type="button"
            className="grid h-11 w-11 place-items-center border border-paper/40 text-2xl leading-none"
            aria-label={nav.closeMenu}
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="relative flex flex-1 flex-col justify-center gap-1 px-6" aria-label={nav.mainLabel}>
          {[{ path: "/", label: locale === "fr" ? "Accueil" : "Home" }, ...links].map(({ path, label }, index) => (
            <Link
              key={path}
              href={localize(path)}
              onClick={() => setOpen(false)}
              aria-current={pathname === path ? "page" : undefined}
              className={`flex items-baseline gap-4 border-b border-white/10 py-3.5 font-display text-[clamp(1.9rem,8vw,2.6rem)] leading-tight transition-[transform,opacity] duration-500 aria-[current=page]:italic aria-[current=page]:text-accent-soft ${
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
              style={{ transitionDelay: open ? `${80 + index * 55}ms` : "0ms" }}
            >
              <span className="font-display text-sm italic text-accent-soft">{String(index + 1).padStart(2, "0")}</span>
              {label}
            </Link>
          ))}
        </nav>

        <div className="relative border-t border-white/10 px-6 pb-8 pt-6">
          <p className="mb-4 font-display text-lg italic text-paper/80">{copy.menuReach}</p>
          <div className="grid grid-cols-2 gap-3">
            <a href={whatsappUrl(REACH[locale].quick.whatsappMessage)} target="_blank" rel="noreferrer" className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-[#1f8f4e] text-[.78rem] font-bold uppercase tracking-[.12em] text-white">
              <WhatsAppIcon className={`h-5 w-5 ${ICON}`} /> {copy.whatsapp}
            </a>
            <a href={telUrl()} className="inline-flex min-h-[52px] items-center justify-center gap-2 bg-accent text-[.78rem] font-bold uppercase tracking-[.12em] text-paper">
              <PhoneIcon className={`h-5 w-5 ${ICON}`} /> {copy.call}
            </a>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <LanguageToggle onDark />
            <ThemeToggle onDark />
          </div>
        </div>
      </div>
    </header>
  );
}
