"use client";

import { useEffect, useRef, useState } from "react";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

export default function Video() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].video;
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [near, setNear] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  // The 2.9 MB clip is only fetched once the visitor scrolls close to it.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "60% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    if (!video.current) return;
    video.current.muted = !muted;
    video.current.play();
    setMuted(!muted);
  };

  return (
    <section className="border-t-4 border-accent bg-ink text-paper dark:bg-ink-deep">
      <div className="mx-auto max-w-[1500px] px-[4.5vw] pb-16 pt-20 max-[800px]:px-5 max-[800px]:pb-10 max-[800px]:pt-14 max-[480px]:px-4">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-[820px]" data-reveal="up">
            <p className="mb-5 flex items-center gap-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent-soft">
              <span className="h-[2px] w-12 bg-accent-soft" aria-hidden="true" data-reveal="rule" data-reveal-delay="150" />
              {copy.eyebrow}
            </p>
            <h2 className="mb-0 font-display text-[clamp(2.6rem,5vw,4.9rem)] font-normal leading-[1.05]">
              {copy.titleFirst}{" "}
              <span className="italic text-accent-soft">{copy.titleSecond}</span>
            </h2>
          </div>
          <button
            className="inline-flex min-h-[52px] items-center justify-center gap-3 border border-paper/50 px-6 text-[.78rem] font-bold uppercase tracking-[.14em] transition-colors hover:border-paper hover:bg-paper hover:text-ink max-[800px]:w-full"
            aria-label={muted ? copy.unmute : copy.mute}
            aria-pressed={!muted}
            onClick={toggleSound}
          >
            <span className={`h-2 w-2 ${muted ? "bg-paper/50" : "bg-accent-soft"}`} aria-hidden="true" />
            {muted ? copy.unmute : copy.mute}
          </button>
        </div>
        <div data-depth ref={frame}>
        <div className="border border-paper/20 p-2 shadow-[0_40px_90px_rgba(0,0,0,.45)] max-[800px]:p-1.5" data-reveal="clip">
          <video className="aspect-video max-h-[72svh] w-full bg-black object-cover" ref={video} src={near ? "/videos/pub.mp4" : undefined} autoPlay muted loop playsInline controls preload="none" />
        </div>
        </div>
      </div>
    </section>
  );
}
