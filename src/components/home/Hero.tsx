"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_HOME_CONTENT, type HeroContent } from "@/lib/home-content";

const INTRO_VISIBLE_MS = 2200;
const INTRO_FADE_MS = 700;

export function Hero({ content = DEFAULT_HOME_CONTENT.hero }: { content?: HeroContent }) {
  const heroVideoSrc = content.video;
  const posterSrc = content.photo || DEFAULT_HOME_CONTENT.hero.photo;

  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [introFading, setIntroFading] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const markReady = () => setVideoReady(true);

    video.muted = true;
    video.addEventListener("loadeddata", markReady);
    video.addEventListener("canplay", markReady);
    video.addEventListener("playing", markReady);

    if (video.readyState >= 2) {
      markReady();
    }

    video.play().catch(() => {});

    return () => {
      video.removeEventListener("loadeddata", markReady);
      video.removeEventListener("canplay", markReady);
      video.removeEventListener("playing", markReady);
    };
  }, [heroVideoSrc]);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setIntroFading(true);
    }, INTRO_VISIBLE_MS);

    const hideTimer = window.setTimeout(() => {
      setShowIntro(false);
    }, INTRO_VISIBLE_MS + INTRO_FADE_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  return (
    <section
      aria-label="StudioR architectural showcase"
      className="relative h-dvh w-full overflow-hidden bg-navy-deep"
    >
      {posterSrc && (
        <Image
          src={posterSrc}
          alt="StudioR architectural showcase"
          fill
          preload
          sizes="100vw"
          className="pointer-events-none object-cover object-center"
        />
      )}

      {heroVideoSrc && (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          loop
          preload="auto"
          poster={posterSrc}
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <source
            src={heroVideoSrc}
            type={heroVideoSrc.endsWith(".webm") ? "video/webm" : "video/mp4"}
          />
        </video>
      )}

      {showIntro && (
        <div
          className={`pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6 transition-opacity duration-700 ease-out ${
            introFading ? "opacity-0" : "opacity-100"
          }`}
        >
          <h1 className="font-serif text-5xl font-normal tracking-[-0.02em] text-white drop-shadow-[0_4px_24px_rgba(6,28,64,0.45)] sm:text-7xl md:text-8xl">
            StudioR
          </h1>
        </div>
      )}
    </section>
  );
}
