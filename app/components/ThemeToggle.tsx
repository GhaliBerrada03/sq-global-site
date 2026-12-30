"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

export default function ThemeToggle({ onDark = false }: { onDark?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { locale } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const isDark = mounted && resolvedTheme === "dark";
  const copy = MESSAGES[locale].theme;

  useEffect(() => setMounted(true), []);

  return (
    <button
      type="button"
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors max-[360px]:h-9 max-[360px]:w-9 ${onDark ? "border-paper/40 text-paper hover:border-accent-soft hover:text-accent-soft" : "border-ink/25 text-ink hover:border-accent hover:text-accent dark:border-white/30 dark:text-paper dark:hover:border-accent-soft dark:hover:text-accent-soft"}`}
      aria-label={isDark ? copy.switchToLight : copy.switchToDark}
      aria-pressed={isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? (
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      ) : (
        <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.5 8.5 0 1 0 20.2 15.4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      )}
      <span className="sr-only">{isDark ? copy.switchToLight : copy.switchToDark}</span>
    </button>
  );
}
