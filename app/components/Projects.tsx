"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { PROJECTS } from "../data/site";
import type { Project, ProjectCategory } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";
import { ArrowIcon } from "./Icons";
import ProjectJourney from "./ProjectJourney";

type ProjectFilter = "all" | ProjectCategory;
type VisibleProject = Project & { label: string; type: string };

export default function Projects({ showJourney = true }: { showJourney?: boolean }) {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].projects;
  const [category, setCategory] = useState<ProjectFilter>("all");
  const [zoomId, setZoomId] = useState<string | null>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const categories: { key: ProjectFilter; label: string }[] = [
    { key: "all", label: copy.filters.all },
    { key: "realizations", label: copy.filters.realizations },
    { key: "works", label: copy.filters.works },
    { key: "concepts", label: copy.filters.concepts },
  ];
  const visible: VisibleProject[] = PROJECTS
    .filter((project) => category === "all" || project.category === category)
    .map((project) => ({ ...project, label: project.title[locale], type: copy.types[project.category] }));
  const zoom = zoomId === null ? null : visible.find((project) => project.id === zoomId) ?? null;
  const setZoom = (project: VisibleProject | null) => setZoomId(project ? project.id : null);

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    document.body.style.overflow = zoomId ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [zoomId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setZoom(null);
        return;
      }
      if (!zoom || visible.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const currentIndex = visible.findIndex((project) => project.id === zoom.id);
      if (currentIndex === -1) return;
      setZoom(visible[(currentIndex + direction + visible.length) % visible.length]);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, zoom]);

  const moveZoom = (direction: -1 | 1) => {
    if (!zoom || visible.length < 2) return;
    const currentIndex = visible.findIndex((project) => project.id === zoom.id);
    if (currentIndex === -1) return;
    setZoom(visible[(currentIndex + direction + visible.length) % visible.length]);
  };

  const finishSwipe = (endX: number | undefined) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null || endX === undefined || Math.abs(startX - endX) < 48) return;
    moveZoom(startX > endX ? 1 : -1);
  };

  return (
    <section className="relative max-w-none overflow-hidden border-y border-line bg-sand/70 px-[4.5vw] py-28 text-ink dark:border-white/10 dark:bg-ink-deep dark:text-paper max-[800px]:px-5 max-[800px]:py-20 max-[480px]:px-4" id="projets">
      <div className="relative mx-auto max-w-[1500px]">
        <div className="mb-9 flex items-end justify-between gap-8 max-[700px]:block" data-reveal="up">
          <div className="max-w-[920px]">
            <p className="mb-5 flex items-center gap-4 text-[.72rem] font-bold uppercase leading-tight tracking-[.22em] text-accent dark:text-accent-soft">
              <span className="h-[2px] w-12 bg-accent dark:bg-accent-soft" data-reveal="rule" data-reveal-delay="150" />
              {copy.eyebrow}
            </p>
            <h2 className="mb-0 max-w-[900px] font-display text-[clamp(2.9rem,5.6vw,5.6rem)] font-normal leading-[1.04] max-[560px]:text-[clamp(2.4rem,11vw,3.6rem)]">
              {copy.title}
            </h2>
          </div>
          <p className="mb-2 flex shrink-0 items-baseline gap-2 text-xs font-semibold tracking-wide text-muted dark:text-slate-400 max-[700px]:mt-5" aria-live="polite" aria-atomic="true">
            <span className="font-display text-4xl italic leading-none text-accent dark:text-accent-soft">{String(visible.length).padStart(2, "0")}</span>
            <span>/ {String(PROJECTS.length).padStart(2, "0")}</span>
          </p>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-y-2 border-ink py-3 dark:border-paper/60" data-reveal="up" data-reveal-delay="100">
          <div className="flex flex-wrap gap-1.5" aria-label={copy.filtersLabel}>
            {categories.map(({ key, label }) => (
              <button key={key} className={`min-h-11 px-5 text-[.75rem] font-bold uppercase tracking-[.14em] transition-colors max-[480px]:flex-auto max-[480px]:px-3 ${category === key ? "bg-accent text-paper" : "text-ink/70 hover:bg-ink hover:text-paper dark:text-paper/70 dark:hover:bg-paper dark:hover:text-ink"}`} onClick={() => setCategory(key)} aria-pressed={category === key}>
                {label}
              </button>
            ))}
          </div>
          <span className="pr-1 font-display text-[.95rem] italic text-muted dark:text-paper/60 max-[560px]:hidden">
            {copy.filtersLabel}
          </span>
        </div>

      <div className="grid grid-cols-12 gap-3 max-[800px]:grid-cols-2 max-[560px]:grid-cols-1">
        {visible.map((project, index) => {
          const { id, label: title, type } = project;
          const layout = index % 5 === 0 ? "col-span-7 h-[450px]" : index % 5 === 1 ? "col-span-5 h-[450px]" : "col-span-4 h-[340px]";
          const desktopWidth = index % 5 === 0 ? "58vw" : index % 5 === 1 ? "42vw" : "34vw";
          return (
          <div className={`max-[800px]:col-span-1 max-[800px]:h-[340px] max-[560px]:h-[290px] ${layout}`} key={id} data-reveal="up" data-reveal-delay={(index % 5) * 90}>
          <button data-tilt="4" className="group relative block h-full w-full overflow-hidden border-0 bg-ink p-0 text-left text-white shadow-[0_18px_40px_rgba(13,26,46,.18)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent" onClick={() => setZoom(project)} aria-label={`${copy.viewProject}: ${title}`}>
            <Image
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
              src={`/images/${id}.webp`}
              alt={title}
              fill
              sizes={`(max-width: 560px) 100vw, (max-width: 800px) 50vw, ${desktopWidth}`}
            />
            <span className="absolute inset-0 bg-gradient-to-t from-ink-deep/85 via-transparent to-ink-deep/20 transition-colors group-hover:from-accent-deep/85" />
            <span className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
              <span className="grid h-10 w-10 shrink-0 place-items-center bg-paper font-display text-[.95rem] italic text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <small className="bg-ink-deep/90 px-3 py-2 text-[.62rem] font-bold uppercase tracking-[.16em]">{type}</small>
            </span>
            <span className="absolute inset-x-5 bottom-5 z-10 flex items-end justify-between gap-3 max-[480px]:inset-x-4 max-[480px]:bottom-4">
              <strong className="min-w-0 font-display text-[clamp(1.15rem,1.7vw,1.5rem)] font-normal leading-tight">{title}</strong>
              <span className="grid h-11 w-11 shrink-0 place-items-center border border-white/50 transition-colors group-hover:border-accent group-hover:bg-accent">
                <ArrowIcon size={17} />
              </span>
            </span>
          </button>
          </div>
          );
        })}
      </div>
      {showJourney && <ProjectJourney />}
      </div>
      {zoom && portalRoot && createPortal(
        <div className="fixed inset-0 z-[110] grid place-items-center bg-black/95 px-5 pb-5 pt-[60px] max-[480px]:px-[10px] max-[480px]:pb-[10px] max-[480px]:pt-[54px]" role="dialog" aria-modal="true" aria-label={zoom.label} onClick={() => setZoom(null)}>
          <button className="absolute right-6 top-[18px] bg-accent px-5 py-2.5 text-[.78rem] font-bold uppercase tracking-[.14em] text-white transition-colors hover:bg-paper hover:text-ink" onClick={() => setZoom(null)} aria-label={copy.close}>{copy.close} ×</button>
          <div
            className="relative flex max-h-[82vh] max-w-[92vw] items-center justify-center"
            onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
            onTouchEnd={(event) => finishSwipe(event.changedTouches[0]?.clientX)}
          >
            <Image
              key={zoom.id}
              className="h-auto max-h-[82vh] w-auto max-w-[92vw] object-contain"
              src={`/images/${zoom.id}.webp`}
              width={zoom.width}
              height={zoom.height}
              alt={zoom.label}
              sizes="92vw"
              quality={85}
              priority
              onClick={(event) => event.stopPropagation()}
            />
            {visible.length > 1 && (
              <>
                <button
                  type="button"
                  className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/65 text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-[480px]:left-1 max-[480px]:h-10 max-[480px]:w-10"
                  aria-label={copy.previousProject}
                  onClick={(event) => { event.stopPropagation(); moveZoom(-1); }}
                >
                  <svg className="h-5 w-5 rotate-180" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/65 text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-[480px]:right-1 max-[480px]:h-10 max-[480px]:w-10"
                  aria-label={copy.nextProject}
                  onClick={(event) => { event.stopPropagation(); moveZoom(1); }}
                >
                  <ArrowIcon size={20} />
                </button>
              </>
            )}
          </div>
        </div>,
        portalRoot,
      )}
    </section>
  );
}
