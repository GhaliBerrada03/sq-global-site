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

  // The 2.9 MB clip is fetched well before the visitor reaches it (about two screens ahead),
  // and the poster shows the first frame instantly in the meantime.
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
      { rootMargin: "200% 0px" },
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
    <section className="border-t-4 border-accent bg-coal text-paper dark:bg-ink-deep">
      <div className="mx-auto grid max-w-[1200px] grid-cols-[1fr_auto] items-center gap-x-[6vw] gap-y-10 px-[4.5vw] py-24 max-[900px]:grid-cols-1 max-[900px]:justify-items-center max-[800px]:px-5 max-[800px]:py-16 max-[480px]:px-4">
        <div className="max-w-[520px] max-[900px]:max-w-none max-[900px]:justify-self-stretch" data-reveal="up">
          <p className="mb-4 text-[.72rem] font-bold uppercase tracking-[.22em] text-accent-soft">
            {copy.eyebrow}
          </p>
          <h2 className="mb-5 font-display text-[clamp(2rem,3.4vw,3.3rem)] font-normal leading-[1.1]">
            {copy.titleFirst}{" "}
            <span className="italic text-accent-soft">{copy.titleSecond}</span>
          </h2>
          <p className="mb-8 max-w-[440px] text-[1rem] leading-[1.75] text-paper/65">{copy.description}</p>
          <button
            className="inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full border border-paper/40 px-6 text-[.75rem] font-bold uppercase tracking-[.14em] transition-colors hover:border-paper hover:bg-paper hover:text-ink max-[480px]:w-full"
            aria-label={muted ? copy.unmute : copy.mute}
            aria-pressed={!muted}
            onClick={toggleSound}
          >
            <span className={`h-2 w-2 rounded-full ${muted ? "bg-paper/50" : "animate-pulse bg-accent-soft"}`} aria-hidden="true" />
            {muted ? copy.unmute : copy.mute}
          </button>
        </div>

        {/* The clip is vertical (phone format): shown in a 9:16 frame so nothing is cropped or stretched.
            No reveal animation: it should be on screen the moment it scrolls in. */}
        <div ref={frame} className="relative w-[min(100%,calc(min(78svh,720px)*9/16))] max-[900px]:w-[min(100%,340px)]">
          <span className="pointer-events-none absolute -inset-3 border border-accent-soft/25 max-[480px]:-inset-2" aria-hidden="true" />
          <video
            className="relative block aspect-[9/16] w-full bg-black object-cover shadow-[0_40px_90px_rgba(0,0,0,.55)]"
            ref={video}
            src={near ? "/videos/pub.mp4" : undefined}
            poster="/videos/pub-poster.webp"
            autoPlay
            muted
            loop
            playsInline
            controls
            preload={near ? "auto" : "none"}
          />
        </div>
      </div>
    </section>
  );
}
