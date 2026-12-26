"use client";

import { useEffect } from "react";

/**
 * One-way scroll reveals + subtle parallax.
 *
 * Progressive enhancement contract:
 * - Without JS, or with prefers-reduced-motion, <html> never gets
 *   .reveal-enabled (see the inline script in layout.tsx) and all
 *   content is simply visible.
 * - With JS, elements carrying [data-reveal] start offset/transparent
 *   via CSS and are revealed exactly once when they enter the viewport.
 *   They are never hidden again when scrolling away.
 * - New nodes (project filter changes, route changes) are picked up by
 *   a MutationObserver, and a safety pass reveals anything already in
 *   the viewport if an observer callback is ever missed.
 */
export default function ScrollEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      root.classList.remove("reveal-enabled");
      return;
    }
    root.classList.add("reveal-enabled");

    const revealed = new WeakSet<Element>();
    const reveal = (el: Element) => {
      if (revealed.has(el)) return;
      revealed.add(el);
      const delay = (el as HTMLElement).dataset.revealDelay;
      if (delay) {
        (el as HTMLElement).style.setProperty("--reveal-delay", `${delay}ms`);
      }
      el.classList.add("is-revealed");
      // Clear the stagger delay after the entrance so hover transitions
      // on the same element are never delayed later.
      window.setTimeout(() => {
        (el as HTMLElement).style.removeProperty("--reveal-delay");
      }, 1600 + (delay ? Number(delay) : 0));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    const watch = (scope: ParentNode) => {
      scope.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach((el) => {
        if (!revealed.has(el)) observer.observe(el);
      });
    };
    watch(document);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            if (node.matches("[data-reveal]:not(.is-revealed)") && !revealed.has(node)) {
              observer.observe(node);
            }
            watch(node);
          }
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    // Safety net: anything sitting in the viewport must end up visible.
    const safety = window.setTimeout(() => {
      document.querySelectorAll("[data-reveal]:not(.is-revealed)").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) reveal(el);
      });
    }, 3500);

    // Subtle parallax: transform-only, rAF-throttled, viewport-gated.
    const parallaxEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-parallax]"),
    );
    let raf = 0;
    const applyParallax = () => {
      raf = 0;
      const viewportCenter = window.innerHeight / 2;
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > window.innerHeight + 80) return;
        const factor = Number(el.dataset.parallax || "0.06");
        const scale = el.dataset.parallaxScale || "1";
        const offset = Math.max(
          -48,
          Math.min(48, (rect.top + rect.height / 2 - viewportCenter) * factor),
        );
        el.style.transform = `translateY(${offset.toFixed(1)}px) scale(${scale})`;
      });
    };
    const queueParallax = () => {
      if (!raf) raf = window.requestAnimationFrame(applyParallax);
    };
    if (parallaxEls.length) {
      applyParallax();
      window.addEventListener("scroll", queueParallax, { passive: true });
      window.addEventListener("resize", queueParallax);
    }

    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.clearTimeout(safety);
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queueParallax);
      window.removeEventListener("resize", queueParallax);
    };
  }, []);

  return null;
}
