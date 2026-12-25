"use client";

import { useState } from "react";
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
    <header className="relative z-50 px-4 pb-3 pt-3 sm:px-6">
      <div className="relative mx-auto flex h-[62px] w-full max-w-[1440px] items-center gap-3 rounded-full border border-white/20 bg-ink/80 px-6 shadow-[0_8px_30px_rgba(20,35,58,.18)] backdrop-blur-2xl min-[1101px]:grid min-[1101px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] min-[1101px]:gap-6 max-[1100px]:h-[54px] max-[1100px]:w-fit max-[1100px]:max-w-full max-[1100px]:gap-1 max-[1100px]:px-2.5">
        <a href="/" className="shrink-0" aria-label={copy.logoLabel}>
          <img className="h-[38px] w-auto brightness-0 invert max-[900px]:h-[34px]" src="/images/logo-transparent.png" alt="SQ Global Équipement" />
        </a>
        <nav
          className={`absolute left-1/2 top-[62px] z-20 w-[min(100%,360px)] -translate-x-1/2 flex-col gap-1 rounded-3xl border border-white/15 bg-ink/90 p-3 shadow-xl backdrop-blur-2xl max-[1100px]:top-[54px] min-[1101px]:static min-[1101px]:flex min-[1101px]:w-auto min-[1101px]:translate-x-0 min-[1101px]:justify-self-center min-[1101px]:flex-row min-[1101px]:items-center min-[1101px]:gap-1.5 min-[1101px]:rounded-full min-[1101px]:border-0 min-[1101px]:bg-white/10 min-[1101px]:p-1 min-[1101px]:shadow-none ${open ? "flex" : "hidden"}`}
          aria-label={copy.mainLabel}
          onClick={() => setOpen(false)}
        >
          <a className="rounded-full px-3 py-2 text-[.78rem] font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white" href="/expertises">{copy.expertise}</a>
          <a className="rounded-full px-3 py-2 text-[.78rem] font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white" href="/projets">{copy.projects}</a>
          <a className="rounded-full px-3 py-2 text-[.78rem] font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white" href="/processus">{copy.process}</a>
          <a className="rounded-full px-3 py-2 text-[.78rem] font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white min-[1101px]:hidden" href="/contact">{copy.contact}</a>
        </nav>
        <div className="flex shrink-0 items-center gap-1 min-[1101px]:justify-self-end min-[1101px]:gap-2">
          <a className="inline-flex min-h-9 items-center gap-1 rounded-full bg-paper px-3 text-xs font-semibold text-ink transition-colors hover:bg-accent hover:text-white max-[1100px]:hidden" href="/contact">
            {copy.projectCta} <ArrowIcon size={14} />
          </a>
          <LanguageToggle />
          <ThemeToggle />
          <button
            className="hidden h-8 w-8 flex-col items-center justify-center gap-[5px] rounded-full border border-white/30 bg-white/10 max-[1100px]:flex"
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
