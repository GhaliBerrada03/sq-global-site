"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowIcon } from "./Icons";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "./LanguageProvider";
import { MESSAGES } from "../data/messages";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].nav;
  const links = [
    { href: "/#expertises", label: copy.expertise, num: "01" },
    { href: "/#projets", label: copy.projects, num: "02" },
    { href: "/#methode", label: copy.process, num: "03" },
    { href: "/#contact", label: copy.contact, num: "04" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b-2 border-accent bg-paper/95 backdrop-blur-md dark:border-accent-soft/60 dark:bg-ink-deep/95">
      <div className="relative mx-auto flex h-[76px] w-full max-w-[1500px] items-center justify-between gap-4 px-[4.5vw] max-[800px]:h-[64px] max-[800px]:px-5 max-[480px]:px-4">
        <Link href="/#top" className="shrink-0" aria-label={copy.logoLabel} onClick={() => setOpen(false)}>
          <span className="block dark:bg-paper dark:px-2 dark:py-1">
            <img className="h-[52px] w-auto max-[800px]:h-[42px] max-[360px]:h-9" src="/images/logo-transparent.png" alt="SQ Global Équipement" />
          </span>
        </Link>

        <nav
          className={`absolute inset-x-0 top-full z-20 flex-col border-b-2 border-accent bg-paper px-5 py-2 shadow-[0_24px_50px_rgba(13,26,46,.18)] dark:bg-ink-deep min-[1101px]:static min-[1101px]:flex min-[1101px]:flex-row min-[1101px]:items-center min-[1101px]:gap-8 min-[1101px]:border-0 min-[1101px]:bg-transparent min-[1101px]:p-0 min-[1101px]:shadow-none ${open ? "flex" : "hidden"}`}
          aria-label={copy.mainLabel}
          onClick={() => setOpen(false)}
        >
          {links.map(({ href, label, num }) => (
            <Link
              key={href}
              className="group flex items-baseline gap-2 border-b border-line py-3.5 text-[.78rem] font-bold uppercase tracking-[.14em] text-ink transition-colors last:border-b-0 hover:text-accent dark:border-white/10 dark:text-paper dark:hover:text-accent-soft min-[1101px]:border-0 min-[1101px]:py-2"
              href={href}
            >
              <span className="font-display text-[.72rem] italic tracking-normal text-accent dark:text-accent-soft">{num}</span>
              <span className="border-b border-transparent pb-0.5 transition-colors group-hover:border-accent dark:group-hover:border-accent-soft">{label}</span>
            </Link>
          ))}
          <div className="flex items-center justify-between border-t border-line py-3 dark:border-white/10 min-[1101px]:hidden">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <div className="flex items-center gap-2 max-[1100px]:hidden">
            <LanguageToggle />
            <ThemeToggle />
          </div>
          <Link
            className="inline-flex min-h-11 items-center gap-2 bg-accent px-5 text-[.75rem] font-bold uppercase tracking-[.12em] text-paper transition-colors hover:bg-ink max-[1100px]:hidden dark:hover:bg-paper dark:hover:text-ink"
            href="/#contact"
          >
            {copy.projectCta} <ArrowIcon size={14} />
          </Link>
          <button
            className="hidden h-11 w-11 shrink-0 flex-col items-center justify-center gap-[6px] border border-ink/25 max-[1100px]:flex dark:border-white/30"
            type="button"
            aria-label={open ? copy.closeMenu : copy.openMenu}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className={`h-[2px] w-5 bg-ink transition-transform dark:bg-paper ${open ? "translate-y-[4px] rotate-45" : ""}`} />
            <span className={`h-[2px] w-5 bg-accent transition-transform dark:bg-accent-soft ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>
    </header>
  );
}
