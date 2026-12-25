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

  return (
    <header className="sticky top-0 z-50 px-4 pb-3 pt-3 sm:px-6 max-[360px]:px-3">
      <div className="relative mx-auto flex h-[62px] w-full max-w-[1440px] items-center gap-3 rounded-full border border-white/20 bg-ink/95 px-6 min-[1101px]:grid min-[1101px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] min-[1101px]:gap-6 max-[1100px]:h-[54px] max-[1100px]:w-full max-[1100px]:max-w-full max-[1100px]:justify-between max-[1100px]:gap-3 max-[1100px]:px-4 max-[360px]:gap-2 max-[360px]:px-2.5">
        <Link href="/#top" className="shrink-0" aria-label={copy.logoLabel} onClick={() => setOpen(false)}>
          <img className="h-[38px] w-auto brightness-0 invert max-[900px]:h-[34px] max-[360px]:h-7" src="/images/logo-transparent.png" alt="SQ Global Équipement" />
        </Link>
        <nav
          className={`absolute left-1/2 top-[62px] z-20 w-[min(100%,360px)] -translate-x-1/2 flex-col gap-1 rounded-3xl border border-white/15 bg-ink p-3 shadow-xl max-[1100px]:top-[54px] min-[1101px]:static min-[1101px]:flex min-[1101px]:w-auto min-[1101px]:translate-x-0 min-[1101px]:justify-self-center min-[1101px]:flex-row min-[1101px]:items-center min-[1101px]:gap-0.5 min-[1101px]:rounded-full min-[1101px]:border-0 min-[1101px]:bg-white/10 min-[1101px]:p-1 min-[1101px]:shadow-none ${open ? "flex" : "hidden"}`}
          aria-label={copy.mainLabel}
          onClick={() => setOpen(false)}
        >
          <Link className="rounded-full px-3 py-2 text-[.78rem] font-medium text-white/75 hover:text-white" href="/#expertises">{copy.expertise}</Link>
          <Link className="rounded-full px-3 py-2 text-[.78rem] font-medium text-white/75 hover:text-white" href="/#projets">{copy.projects}</Link>
          <Link className="rounded-full px-3 py-2 text-[.78rem] font-medium text-white/75 hover:text-white" href="/#methode">{copy.process}</Link>
          <Link className="rounded-full px-3 py-2 text-[.78rem] font-medium text-white/75 hover:text-white min-[1101px]:hidden" href="/#contact">{copy.contact}</Link>
          <div className="mt-2 flex items-center justify-between border-t border-white/15 px-2 pt-3 min-[1101px]:hidden">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </nav>
        <div className="flex shrink-0 items-center gap-2 min-[1101px]:justify-self-end">
          <Link className="inline-flex min-h-9 items-center gap-1 rounded-full bg-paper px-3 text-xs font-semibold text-ink hover:bg-accent hover:text-white max-[1100px]:hidden" href="/#contact">
            {copy.projectCta} <ArrowIcon size={14} />
          </Link>
          <div className="flex items-center gap-2 max-[1100px]:hidden">
            <LanguageToggle />
            <ThemeToggle />
          </div>
          <button
            className="hidden h-8 w-8 shrink-0 flex-col items-center justify-center gap-[5px] rounded-full border border-white/30 bg-white/10 max-[1100px]:flex"
            type="button"
            aria-label={open ? copy.closeMenu : copy.openMenu}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className={`h-0.5 w-4 bg-white transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
            <span className={`h-0.5 w-4 bg-white transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>
    </header>
  );
}
