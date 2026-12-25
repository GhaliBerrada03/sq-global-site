"use client";

import { useEffect } from "react";

export default function ScrollEffects() {
  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const sections = document.querySelectorAll<HTMLElement>(
      "main > section:not(.hero), main > .inner-page > section",
    );
    sections.forEach((section) => {
      section.classList.add("opacity-0", "translate-y-7", "transition-all", "duration-700", "ease-out");
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("opacity-100", entry.isIntersecting);
          entry.target.classList.toggle("translate-y-0", entry.isIntersecting);
          entry.target.classList.toggle("opacity-0", !entry.isIntersecting);
          entry.target.classList.toggle("translate-y-7", !entry.isIntersecting);
        });
      },
      { threshold: 0.08, rootMargin: "-6% 0px -6% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return null;
}
