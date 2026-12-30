"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowIcon, PhoneIcon, WhatsAppIcon } from "./Icons";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "./LanguageProvider";
import { MESSAGES } from "../data/messages";
import { REACH } from "../data/reach";
import { COMPANY, EXPERTISES } from "../data/site";
import { stripLocale } from "../lib/i18n";
import { PRIMARY_PHONE, telUrl, whatsappUrl } from "../lib/contact";

const ICON = "fill-none stroke-current [stroke-width:1.8]";

function Chevron({ open, className = "" }: { open: boolean; className?: string }) {
  return (
    <svg
      className={`h-3 w-3 transition-transform duration-300 ${open ? "rotate-180" : ""} ${className}`}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Floating glass pill navbar. It follows the light/dark theme everywhere; on the
 * home page (`overlay`) it starts nearly transparent over the hero and turns
 * solid on scroll. Desktop: "Expertises" opens a dropdown with the five trades.
 * Mobile: call button + full-screen menu, with the trades in an accordion.
 */
export default function Header({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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

  // Full-screen menu: lock page scroll and close on Escape.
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

  // Dropdown: Escape closes it.
  useEffect(() => {
    if (!mega) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMega(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mega]);

  useEffect(() => {
    setOpen(false);
    setMega(false);
  }, [pathname]);

  // Hover intent: a short grace period so the panel doesn't flicker shut while
  // the pointer travels from the link down into it.
  const showMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(true);
  };
  const hideMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(false), 140);
  };

  // Over the hero the bar has no surface at all: logo and links sit on the image like
  // part of the composition. The glass pill only appears once the page scrolls.
  const transparent = overlay && !scrolled && !mega && !open;

  return (
    <header className={`${overlay ? "fixed" : "sticky"} inset-x-0 top-0 z-50 px-4 pt-3 max-[800px]:px-2 max-[800px]:pt-2`}>
      <div className="relative mx-auto max-w-[1500px]" onMouseLeave={hideMega}>
        <div
          className={`flex items-center gap-4 rounded-full border pl-6 pr-2 text-ink transition-[height,background-color,border-color,box-shadow,backdrop-filter] duration-500 dark:text-paper max-[800px]:pl-4 max-[800px]:pr-1.5 ${
            scrolled ? "h-[60px]" : "h-[68px] max-[800px]:h-[60px]"
          } ${
            transparent
              ? "border-transparent bg-transparent"
              : "border-line/80 bg-paper/90 backdrop-blur-xl shadow-[0_16px_44px_rgba(0,0,0,.12)] dark:border-white/10 dark:bg-[#0e0e0e]/88 dark:shadow-[0_16px_44px_rgba(0,0,0,.5)]"
          }`}
        >
          <Link href={localize("/")} className="relative shrink-0" aria-label={nav.logoLabel}>
            {/* Transparent logo marks: ivory on dark, navy/burgundy on light. */}
            <Image
              className="hidden h-9 w-auto dark:block max-[800px]:h-7"
              src={COMPANY.mark.onDark.src}
              width={COMPANY.mark.onDark.width}
              height={COMPANY.mark.onDark.height}
              sizes="170px"
              alt={COMPANY.name}
              priority
            />
            <Image
              className="block h-9 w-auto dark:hidden max-[800px]:h-7"
              src={COMPANY.mark.onLight.src}
              width={COMPANY.mark.onLight.width}
              height={COMPANY.mark.onLight.height}
              sizes="170px"
              alt={COMPANY.name}
              priority
            />
          </Link>

          <nav className="flex flex-1 items-center justify-center gap-1 max-[1100px]:hidden" aria-label={nav.mainLabel}>
            {links.map(({ path, label }) => {
              const current = pathname === path;
              const base =
                "relative inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[.72rem] font-bold uppercase tracking-[.16em] transition-colors";
              const state = current
                ? "bg-ink/[.07] dark:bg-white/[.09]"
                : "text-ink/75 hover:bg-ink/[.05] hover:text-ink dark:text-paper/75 dark:hover:bg-white/[.07] dark:hover:text-paper";

              if (path === "/expertises") {
                return (
                  <div key={path} className="flex items-center" onMouseEnter={showMega}>
                    <Link href={localize(path)} aria-current={current ? "page" : undefined} className={`${base} ${mega ? "bg-ink/[.05] dark:bg-white/[.07]" : ""} ${state} pr-2`}>
                      {label}
                    </Link>
                    <button
                      type="button"
                      className="-ml-1 grid h-10 w-7 place-items-center rounded-full text-ink/60 transition-colors hover:text-ink dark:text-paper/60 dark:hover:text-paper"
                      aria-label={copy.megaTitle}
                      aria-expanded={mega}
                      aria-controls="mega-expertise"
                      onClick={() => (mega ? setMega(false) : showMega())}
                    >
                      <Chevron open={mega} />
                    </button>
                  </div>
                );
              }

              return (
                <Link
                  key={path}
                  href={localize(path)}
                  aria-current={current ? "page" : undefined}
                  className={`${base} ${state}`}
                  onMouseEnter={hideMega}
                >
                  {current && <span className="h-1.5 w-1.5 rounded-full bg-accent dark:bg-accent-soft" aria-hidden="true" />}
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2 min-[1101px]:ml-0">
            <a
              href={telUrl()}
              className="inline-flex items-center gap-2 px-2 text-[.8rem] font-bold tracking-wide text-ink/80 transition-colors hover:text-ink dark:text-paper/80 dark:hover:text-paper max-[1279px]:hidden"
            >
              <PhoneIcon className={`h-4 w-4 ${ICON}`} />
              {PRIMARY_PHONE}
            </a>
            <div className="flex items-center gap-2 max-[1100px]:hidden">
              <LanguageToggle />
              <ThemeToggle />
            </div>
            <Link
              href={localize("/contact")}
              className="group inline-flex h-12 items-center gap-3 rounded-full bg-accent pl-5 pr-1.5 text-[.72rem] font-bold uppercase tracking-[.14em] text-paper transition-[background-color,box-shadow] hover:bg-accent-deep hover:shadow-[0_10px_30px_rgba(101,28,36,.35)] max-[640px]:hidden max-[800px]:h-11"
            >
              {copy.quote}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-accent transition-transform duration-300 group-hover:-rotate-45 max-[800px]:h-8 max-[800px]:w-8">
                <ArrowIcon size={14} />
              </span>
            </Link>
            <a
              href={telUrl()}
              aria-label={`${copy.call} ${PRIMARY_PHONE}`}
              className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 transition-colors hover:border-accent dark:border-white/20 dark:hover:border-accent-soft min-[1101px]:hidden"
            >
              <PhoneIcon className={`h-[18px] w-[18px] ${ICON}`} />
            </a>
            <button
              type="button"
              className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] rounded-full bg-[#0a0a0a] text-paper dark:bg-paper dark:text-[#0a0a0a] min-[1101px]:hidden"
              aria-label={open ? nav.closeMenu : nav.openMenu}
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span className={`h-[1.5px] w-[18px] bg-current transition-transform duration-300 ${open ? "translate-y-[3.25px] rotate-45" : ""}`} />
              <span className={`h-[1.5px] bg-current transition-[transform,width,margin] duration-300 ${open ? "ml-0 w-[18px] -translate-y-[3.25px] -rotate-45" : "ml-1.5 w-3"}`} />
            </button>
          </div>
        </div>

        {/* Desktop dropdown: the five trades with their photos. */}
        <div
          id="mega-expertise"
          onMouseEnter={showMega}
          className={`absolute inset-x-0 top-full pt-2 transition-[opacity,transform,visibility] duration-300 max-[1100px]:hidden ${
            mega ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
          }`}
        >
          <div className="grid grid-cols-[280px_1fr] gap-8 rounded-[28px] border border-line/80 bg-paper p-6 text-ink shadow-[0_30px_80px_rgba(0,0,0,.18)] backdrop-blur-xl dark:border-white/10 dark:bg-[#0e0e0e] dark:text-paper dark:shadow-[0_30px_80px_rgba(0,0,0,.6)] max-[1279px]:grid-cols-[220px_1fr] max-[1279px]:gap-6">
            <div className="flex flex-col justify-between gap-6 py-2 pl-2">
              <div>
                <p className="mb-3 text-[.68rem] font-bold uppercase tracking-[.22em] text-accent dark:text-accent-soft">{copy.links.expertise}</p>
                <p className="mb-3 font-display text-[1.45rem] leading-[1.15]">{copy.megaTitle}</p>
                <p className="m-0 text-[.88rem] leading-[1.65] text-ink/65 dark:text-paper/60">{copy.megaText}</p>
              </div>
              <Link
                href={localize("/expertises")}
                onClick={() => setMega(false)}
                className="group inline-flex items-center gap-2 text-[.72rem] font-bold uppercase tracking-[.16em] text-accent dark:text-accent-soft"
              >
                {copy.allExpertise}
                <span className="transition-transform group-hover:translate-x-1"><ArrowIcon size={14} /></span>
              </Link>
            </div>

            <ul className="m-0 grid list-none grid-cols-5 gap-3 p-0">
              {EXPERTISES.map((item, index) => (
                <li key={item.id}>
                  <Link
                    href={`${localize("/expertises")}#${item.id}`}
                    onClick={() => setMega(false)}
                    className="group block rounded-2xl p-1.5 transition-colors hover:bg-ink/[.04] dark:hover:bg-white/[.05]"
                  >
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-xl">
                      <Image
                        src={item.image.src}
                        width={item.image.width}
                        height={item.image.height}
                        sizes="200px"
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-paper/90 font-display text-[.7rem] italic text-accent">
                        {index + 1}
                      </span>
                    </span>
                    <span className="mt-3 block px-1 text-[.72rem] font-bold uppercase leading-[1.4] tracking-[.1em]">
                      {item.title[locale]}
                    </span>
                    <span className="mt-1 line-clamp-2 block px-1 text-[.78rem] leading-[1.5] text-ink/60 dark:text-paper/55">
                      {item.description[locale]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Mobile dropdown: a card under the bar; the page stays visible, dimmed, behind it. */}
      <div
        className={`fixed inset-0 -z-10 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 min-[1101px]:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />
      <div
        id="site-menu"
        className={`absolute inset-x-4 top-full mt-2 origin-top overflow-hidden rounded-[28px] border border-line/80 bg-paper text-ink shadow-[0_30px_80px_rgba(0,0,0,.25)] transition-[opacity,transform,visibility] duration-300 dark:border-white/10 dark:bg-[#0e0e0e] dark:text-paper min-[1101px]:hidden max-[800px]:inset-x-2 ${
          open ? "visible translate-y-0 scale-100 opacity-100" : "invisible -translate-y-2 scale-[.98] opacity-0"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={copy.menuTitle}
      >
        <div className="max-h-[calc(100svh-96px)] overflow-y-auto">
          <nav className="px-5 pt-3" aria-label={nav.mainLabel}>
            <ul className="m-0 list-none p-0">
              {[{ path: "/", label: locale === "fr" ? "Accueil" : "Home" }, ...links].map(({ path, label }, index) => {
                const linkClass =
                  "flex flex-1 items-baseline gap-3 py-3.5 font-display text-[1.55rem] leading-tight aria-[current=page]:italic aria-[current=page]:text-accent dark:aria-[current=page]:text-accent-soft";
                const number = <span className="w-6 font-display text-[.8rem] italic text-accent dark:text-accent-soft">{String(index + 1).padStart(2, "0")}</span>;
                return (
                  <li
                    key={path}
                    className={`border-b border-ink/10 transition-[transform,opacity] duration-500 last:border-b-0 dark:border-white/10 ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
                    style={{ transitionDelay: open ? `${60 + index * 45}ms` : "0ms" }}
                  >
                    {path === "/expertises" ? (
                      <>
                        <div className="flex items-center">
                          <Link href={localize(path)} onClick={() => setOpen(false)} aria-current={pathname === path ? "page" : undefined} className={linkClass}>
                            {number}
                            {label}
                          </Link>
                          <button
                            type="button"
                            className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 dark:border-white/20"
                            aria-label={copy.megaTitle}
                            aria-expanded={subOpen}
                            aria-controls="menu-expertise"
                            onClick={() => setSubOpen((value) => !value)}
                          >
                            <Chevron open={subOpen} />
                          </button>
                        </div>
                        <div id="menu-expertise" className={`grid transition-[grid-template-rows] duration-300 ${subOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                          <ul className="m-0 list-none overflow-hidden p-0 pl-9">
                            {EXPERTISES.map((item) => (
                              <li key={item.id}>
                                <Link
                                  href={`${localize("/expertises")}#${item.id}`}
                                  onClick={() => setOpen(false)}
                                  className="flex items-center gap-3 py-2 text-[.92rem] text-ink/75 transition-colors hover:text-ink dark:text-paper/75 dark:hover:text-paper"
                                >
                                  <span className="relative h-9 w-12 shrink-0 overflow-hidden rounded-lg">
                                    <Image src={item.image.src} fill sizes="48px" alt="" className="object-cover" />
                                  </span>
                                  {item.title[locale]}
                                </Link>
                              </li>
                            ))}
                            <li className="pb-3" />
                          </ul>
                        </div>
                      </>
                    ) : (
                      <Link href={localize(path)} onClick={() => setOpen(false)} aria-current={pathname === path ? "page" : undefined} className={linkClass}>
                        {number}
                        {label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="m-2 rounded-[22px] bg-sand/70 p-4 dark:bg-white/[.05]">
            <p className="mb-3 font-display text-[1.02rem] italic text-ink/80 dark:text-paper/80">{copy.menuReach}</p>
            <div className="grid grid-cols-2 gap-2.5">
              <a href={whatsappUrl(REACH[locale].quick.whatsappMessage)} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1f8f4e] text-[.74rem] font-bold uppercase tracking-[.12em] text-white">
                <WhatsAppIcon className="h-5 w-5" /> {copy.whatsapp}
              </a>
              <a href={telUrl()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent text-[.74rem] font-bold uppercase tracking-[.12em] text-paper">
                <PhoneIcon className={`h-5 w-5 ${ICON}`} /> {copy.call}
              </a>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
