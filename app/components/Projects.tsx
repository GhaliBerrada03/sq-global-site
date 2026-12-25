"use client";

import { useEffect, useState } from "react";
import { PROJECTS } from "../data/site";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

type Project = (typeof PROJECTS)[number];
type ZoomProject = [file: string, title: string] | null;
type ProjectFilter = "all" | "realizations" | "works" | "concepts";
type VisibleProject = { file: string; title: string; type: string };

export default function Projects() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].projects;
  const [category, setCategory] = useState<ProjectFilter>("all");
  const [zoom, setZoom] = useState<ZoomProject>(null);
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
    document.body.style.overflow = zoom ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [zoom]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setZoom(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return (
    <section className="max-w-none bg-sand px-[4.5vw] py-28 text-ink dark:bg-[#0d1624] dark:text-paper max-[800px]:px-5 max-[800px]:py-20 max-[480px]:px-4" id="projets">
      <div className="mx-auto mb-12 flex max-w-[1500px] items-end justify-between gap-[30px] max-[800px]:block">
        <div className="max-w-[980px]">
          <p className="mb-4 text-[.72rem] font-extrabold uppercase leading-tight tracking-[.15em] text-accent">{copy.eyebrow}</p>
          <h2 className="mb-0 max-w-[900px] font-display text-[clamp(3.7rem,6.3vw,7.2rem)] font-semibold normal-case leading-[.98] tracking-[-.045em] max-[800px]:text-[clamp(3.2rem,13vw,5.2rem)] max-[480px]:text-[clamp(2.75rem,14vw,4.2rem)]">{copy.title}</h2>
        </div>
        <div className="flex flex-wrap justify-end gap-[7px] pb-2 max-[800px]:mt-6 max-[800px]:justify-start" aria-label={copy.filtersLabel}>
          {categories.map(({ key, label }) => (
            <button key={key} className={`rounded-full border border-ink/15 px-4 py-2 text-[.78rem] font-semibold transition-colors dark:border-white/30 max-[480px]:flex-auto ${category === key ? "bg-ink text-paper dark:bg-accent dark:text-white" : "bg-transparent text-ink hover:bg-white dark:text-paper dark:hover:bg-white/10"}`} onClick={() => setCategory(key)} aria-pressed={category === key}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-[1500px] grid-cols-12 gap-4 max-[800px]:grid-cols-1">
        {visible.map(({ file, title, type }, index) => (
          <button className={`group relative col-span-4 h-[390px] overflow-hidden rounded-2xl border-0 bg-ink p-0 text-left text-white shadow-sm max-[800px]:col-span-1 max-[800px]:h-[340px] max-[480px]:h-[280px] ${index % 5 === 0 || index % 5 === 3 ? "col-span-8" : ""}`} key={file} onClick={() => setZoom([file, title])} aria-label={`${copy.viewProject}: ${title}`}>
            <img className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" src={`/images/${file}.webp`} alt={title} loading="lazy" />
            <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/5 to-transparent" />
            <span className="absolute inset-x-6 bottom-[22px] z-10 flex flex-col max-[480px]:inset-x-4 max-[480px]:bottom-4">
              <small className="mb-1 text-[.68rem] uppercase tracking-[.12em]">{type}</small>
              <strong className="text-lg font-semibold tracking-tight">{title}</strong>
            </span>
          </button>
        ))}
      </div>
      {zoom && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/95 px-5 pb-5 pt-[60px] max-[480px]:px-[10px] max-[480px]:pb-[10px] max-[480px]:pt-[54px]" role="dialog" aria-modal="true" aria-label={zoom[1]} onClick={() => setZoom(null)}>
          <button className="absolute right-6 top-[18px] border border-white/50 bg-transparent px-3 py-[9px] text-white" onClick={() => setZoom(null)} aria-label={copy.close}>{copy.close} ×</button>
          <img className="max-h-[82vh] max-w-[92vw] object-contain" src={`/images/${zoom[0]}.webp`} alt={zoom[1]} onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </section>
  );
}
