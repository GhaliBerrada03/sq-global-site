"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * GSAP-driven 3D motion, declared in markup:
 *   data-tilt="6"   pointer-following 3D tilt (max degrees), fine pointers only
 *   data-depth      scroll-scrubbed entrance: the block rises out of depth (rotateX → 0)
 *
 * Never put these on an element that also has data-reveal: the reveal system
 * animates `transform` with CSS transitions, which would fight GSAP.
 * Everything is skipped under prefers-reduced-motion.
 */
export default function MotionEffects() {
  const pathname = usePathname();

  // Pointer tilt, via one delegated listener so filtered/added cards just work.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduced || !finePointer) return;

    let current: HTMLElement | null = null;
    const release = (el: HTMLElement) =>
      gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.8, ease: "elastic.out(1, 0.6)", overwrite: "auto" });

    const onMove = (event: PointerEvent) => {
      const el = (event.target as Element | null)?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (el !== current) {
        if (current) release(current);
        current = el;
      }
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      const max = Number(el.dataset.tilt) || 6;
      gsap.to(el, {
        rotationY: px * max * 2,
        rotationX: -py * max * 2,
        transformPerspective: 1000,
        transformOrigin: "50% 50%",
        duration: 0.5,
        ease: "power2.out",
        overwrite: "auto",
      });
    };
    const onLeave = () => {
      if (current) release(current);
      current = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Depth entrances, rebuilt for each page.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((el) => {
        gsap.fromTo(
          el,
          { rotationX: 24, scale: 0.88, y: 60, transformPerspective: 1400, transformOrigin: "50% 100%" },
          {
            rotationX: 0,
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: 0.6 },
          },
        );
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
