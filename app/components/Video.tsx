"use client";

import { useRef, useState } from "react";
import { MESSAGES } from "../data/messages";
import { useLanguage } from "./LanguageProvider";

export default function Video() {
  const { locale } = useLanguage();
  const copy = MESSAGES[locale].video;
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const toggleSound = () => {
    if (!video.current) return;
    video.current.muted = !muted;
    video.current.play();
    setMuted(!muted);
  };

  return (
    <section className="mx-auto mt-10 grid max-w-[1380px] grid-cols-[.72fr_1.28fr] items-center gap-12 rounded-[28px] bg-ink px-[5vw] py-[72px] text-paper dark:bg-[#1b293d] max-[800px]:mt-5 max-[800px]:grid-cols-1 max-[800px]:gap-7 max-[800px]:rounded-2xl max-[800px]:px-5 max-[800px]:py-10">
      <div>
        <p className="mb-5 text-[.72rem] font-extrabold uppercase leading-tight tracking-[.15em]">{copy.eyebrow}</p>
        <h2 className="mb-7 font-display text-[clamp(3.1rem,5vw,5.8rem)] font-semibold normal-case leading-[.98] tracking-[-.045em] max-[800px]:text-[clamp(3.2rem,13vw,5.2rem)]">
          {copy.titleFirst}<br />{copy.titleSecond}
        </h2>
        <button
          className="inline-flex min-h-[50px] items-center justify-center gap-[18px] border border-paper px-5 py-3 text-[.82rem] font-extrabold transition-colors hover:bg-paper hover:text-ink max-[800px]:w-full"
          aria-label={muted ? copy.unmute : copy.mute}
          onClick={toggleSound}
        >
          {muted ? copy.unmute : copy.mute}
        </button>
      </div>
      <video className="aspect-video max-h-[460px] w-full rounded-xl bg-black object-cover" ref={video} src="/videos/pub.mp4" autoPlay muted loop playsInline controls />
    </section>
  );
}
