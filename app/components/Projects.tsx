"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PROJECTS } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";
import { ArrowIcon } from "./Icons";
import ProjectJourney from "./ProjectJourney";

type Project = (typeof PROJECTS)[number];
type ZoomProject = [file: string, title: string] | null;
type ProjectFilter = "all" | "realizations" | "works" | "concepts";
type VisibleProject = { file: string; title: string; type: string };

export default function Projects() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].projects;
  const [category, setCategory] = useState<ProjectFilter>("all");
  const [zoom, setZoom] = useState<ZoomProject>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const categories: { key: ProjectFilter; label: string }[] = [
    { key: "all", label: copy.filters.all },
    { key: "realizations", label: copy.filters.realizations },
    { key: "works", label: copy.filters.works },
    { key: "concepts", label: copy.filters.concepts },
  ];
  const categoryKeys: Record<string, Exclude<ProjectFilter, "all">> = {
    Réalisations: "realizations",
    Chantiers: "works",
    Conception: "concepts",
  };
  const visible: VisibleProject[] = PROJECTS.flatMap((project: Project, index) => {
    const typeKey = categoryKeys[project[2]];
    if (category !== "all" && category !== typeKey) return [];
    return [{ file: project[0], title: copy.items[index], type: copy.types[typeKey] }];
  });

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    document.body.style.overflow = zoom ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [zoom]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setZoom(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return (
    <section className="relative max-w-none overflow-hidden bg-sand px-[4.5vw] py-28 text-ink dark:bg-[#0d1624] dark:text-paper max-[800px]:px-5 max-[800px]:py-20 max-[480px]:px-4" id="projets">
      <div className="pointer-events-none absolute -right-40 -top-36 h-[28rem] w-[28rem] rounded-full bg-accent/[.06] blur-3xl dark:bg-accent/[.12]" />
      <div className="relative mx-auto max-w-[1500px]">
        <div className="mb-9 flex items-end justify-between gap-8 max-[700px]:block">
          <div className="max-w-[920px]">
            <p className="mb-5 flex items-center gap-3 text-[.7rem] font-extrabold uppercase leading-tight tracking-[.16em] text-accent">
              <span className="h-px w-8 bg-accent" />
              {copy.eyebrow}
            </p>
            <h2 className="mb-0 max-w-[900px] font-display text-[clamp(3.2rem,5.7vw,6.5rem)] font-semibold normal-case leading-[.96] tracking-[-.055em] max-[800px]:text-[clamp(3rem,10vw,5rem)] max-[560px]:text-[clamp(2.55rem,12vw,4rem)]">
              {copy.title}
            </h2>
          </div>
          <p className="mb-2 flex shrink-0 items-baseline gap-2 text-xs font-semibold tracking-wide text-muted dark:text-slate-400 max-[700px]:mt-5" aria-live="polite" aria-atomic="true">
            <span className="font-display text-3xl font-semibold tracking-tight text-ink dark:text-paper">{String(visible.length).padStart(2, "0")}</span>
            <span>/ {String(PROJECTS.length).padStart(2, "0")}</span>
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white/70 p-2 dark:border-white/10 dark:bg-white/[.04] max-[560px]:rounded-xl">
          <div className="flex flex-wrap gap-1.5" aria-label={copy.filtersLabel}>
            {categories.map(({ key, label }) => (
              <button key={key} className={`min-h-10 rounded-xl px-4 text-[.76rem] font-semibold transition-colors max-[480px]:flex-auto ${category === key ? "bg-ink text-paper shadow-sm dark:bg-accent dark:text-white" : "text-muted hover:bg-sand hover:text-ink dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"}`} onClick={() => setCategory(key)} aria-pressed={category === key}>
                {label}
              </button>
            ))}
          </div>
          <span className="pr-3 text-[.66rem] font-bold uppercase tracking-[.12em] text-muted dark:text-slate-400 max-[560px]:hidden">
            {copy.filtersLabel}
          </span>
        </div>

      <div className="grid grid-cols-12 gap-4 max-[800px]:grid-cols-2 max-[560px]:grid-cols-1">
        {visible.map(({ file, title, type }, index) => (
          <button className={`group relative overflow-hidden rounded-2xl border-0 bg-ink p-0 text-left text-white shadow-[0_12px_36px_rgba(20,35,58,.12)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_48px_rgba(20,35,58,.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent max-[800px]:col-span-1 max-[800px]:h-[340px] max-[560px]:h-[280px] ${index % 5 === 0 ? "col-span-7 h-[430px]" : index % 5 === 1 ? "col-span-5 h-[430px]" : "col-span-4 h-[330px]"}`} key={file} onClick={() => setZoom([file, title])} aria-label={`${copy.viewProject}: ${title}`}>
            <img className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]" src={`/images/${file}.webp`} alt={title} loading="lazy" />
            <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-ink/10 transition-colors group-hover:from-ink/95" />
            <span className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/25 bg-ink/35 text-[.68rem] font-bold backdrop-blur-md">
                {String(index + 1).padStart(2, "0")}
              </span>
              <small className="rounded-full border border-white/25 bg-ink/35 px-3 py-1.5 text-[.62rem] font-semibold uppercase tracking-[.1em] backdrop-blur-md">{type}</small>
            </span>
            <span className="absolute inset-x-5 bottom-5 z-10 flex items-end justify-between gap-3 max-[480px]:inset-x-4 max-[480px]:bottom-4">
              <strong className="min-w-0 text-[clamp(1rem,1.6vw,1.35rem)] font-semibold leading-tight tracking-tight">{title}</strong>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/45 bg-white/10 transition-colors group-hover:bg-white group-hover:text-ink">
                <ArrowIcon size={17} />
              </span>
            </span>
          </button>
        ))}
      </div>
      <ProjectJourney />
      </div>
      {zoom && portalRoot && createPortal(
        <div className="fixed inset-0 z-[110] grid place-items-center bg-black/95 px-5 pb-5 pt-[60px] max-[480px]:px-[10px] max-[480px]:pb-[10px] max-[480px]:pt-[54px]" role="dialog" aria-modal="true" aria-label={zoom[1]} onClick={() => setZoom(null)}>
          <button className="absolute right-6 top-[18px] rounded-full border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white hover:text-ink" onClick={() => setZoom(null)} aria-label={copy.close}>{copy.close} ×</button>
          <img className="max-h-[82vh] max-w-[92vw] object-contain" src={`/images/${zoom[0]}.webp`} alt={zoom[1]} loading="eager" fetchPriority="high" onClick={(event) => event.stopPropagation()} />
        </div>,
        portalRoot,
      )}
    </section>
  );
}
