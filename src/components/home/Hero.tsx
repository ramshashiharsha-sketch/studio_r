"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DEFAULT_HOME_CONTENT, type HeroContent } from "@/lib/home-content";

const POINTS = [
  "Architecture, construction & interiors",
  "One team, one point of contact",
  "Projects across India",
];

const STAGES = [
  { step: "01", title: "Site & Blueprint", discipline: "Masterplanning & Setting Out" },
  { step: "02", title: "Foundation & Plinth", discipline: "Civil Construction" },
  { step: "03", title: "Structural Framework", discipline: "Steel & Concrete Engineering" },
  { step: "04", title: "Slabs & Cantilevers", discipline: "Post-Tensioned Structure" },
  { step: "05", title: "Glass, Stone & Landscape", discipline: "Architecture & Façade" },
];

const MIN_VIDEO_TIME = 0.05;

export function Hero({ content = DEFAULT_HOME_CONTENT.hero }: { content?: HeroContent }) {
  const heroVideoSrc = content.video;
  const [heroLine1, ...heroRest] = content.heading.split("\n");
  const heroLine2 = heroRest.join(" ").trim();
  const reducedMotion = useReducedMotion();
  const [saveData, setSaveData] = useState(false);
  const [isMobileOrTouch, setIsMobileOrTouch] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [mobileVideoReady, setMobileVideoReady] = useState(false);
  const [mobileStageIdx, setMobileStageIdx] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const mobileHeroRef = useRef<HTMLDivElement>(null);
  const mobileImgRef = useRef<HTMLDivElement>(null);
  const mobileVideoRef = useRef<HTMLVideoElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const pendingTimeRef = useRef<number | null>(null);
  const lastRequestedTimeRef = useRef(-1);
  const lastSeekStartRef = useRef(0);

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- check user data-saver preference once on mount
      setSaveData(true);
    }
    const checkViewport = () => {
      const small = window.innerWidth < 768;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      setIsMobileViewport(small);
      setIsMobileOrTouch(small || coarse);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport, { passive: true });
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  const interactive = !reducedMotion && !saveData && !isMobileOrTouch;
  const mobileCinematic = !reducedMotion && !saveData && isMobileViewport;

  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, [interactive]);

  useEffect(() => {
    if (!interactive) return;
    const video = videoRef.current;
    if (!video) return;

    const getBounds = () => {
      const dur = Number.isFinite(video.duration) && video.duration > 0.2 ? video.duration : 10;
      return { min: Math.min(MIN_VIDEO_TIME, dur * 0.05), max: Math.max(0.1, dur - 0.05) };
    };

    const issueSeek = (time: number) => {
      const now = performance.now();
      if (video.seeking && now - lastSeekStartRef.current < 350) {
        pendingTimeRef.current = time;
        return;
      }
      pendingTimeRef.current = null;
      lastRequestedTimeRef.current = time;
      lastSeekStartRef.current = now;
      video.currentTime = time;
    };

    const onLoadedMetadata = () => {
      const { min, max } = getBounds();
      const initial = min + targetProgressRef.current * (max - min);
      issueSeek(initial);
      ScrollTrigger.refresh();
    };

    const onReady = () => {
      setVideoReady(true);
    };

    const onSeeked = () => {
      setVideoReady(true);
      const next = pendingTimeRef.current;
      if (next !== null) {
        pendingTimeRef.current = null;
        if (Math.abs(next - video.currentTime) > 0.015) {
          issueSeek(next);
        }
      }
    };

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("loadeddata", onReady);
    video.addEventListener("canplay", onReady);
    video.addEventListener("seeked", onSeeked);

    if (video.readyState >= 1) onLoadedMetadata();
    if (video.readyState >= 2) onReady();

    const tick = () => {
      if (video.readyState < 1) return;
      const target = targetProgressRef.current;
      const nextSmooth = smoothProgressRef.current + (target - smoothProgressRef.current) * 0.16;
      smoothProgressRef.current = Math.abs(target - nextSmooth) < 0.0005 ? target : nextSmooth;

      const { min, max } = getBounds();
      const desiredTime = min + smoothProgressRef.current * (max - min);

      if (Math.abs(desiredTime - lastRequestedTimeRef.current) > 0.015) {
        issueSeek(desiredTime);
      }
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("seeked", onSeeked);
    };
  }, [interactive]);

  useEffect(() => {
    if (!mobileCinematic) return;
    const video = mobileVideoRef.current;
    if (!video) return;

    const markReady = () => setMobileVideoReady(true);
    const tryPlay = () => {
      video.play().catch(() => {});
    };

    const syncFromVideo = () => {
      if (!video.duration || !Number.isFinite(video.duration)) return;
      const progress = Math.min(1, Math.max(0, video.currentTime / video.duration));
      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleX(${progress})`;
      }
      const nextStage = Math.min(STAGES.length - 1, Math.floor(progress * STAGES.length));
      setMobileStageIdx(nextStage);
    };

    video.addEventListener("canplay", markReady);
    video.addEventListener("playing", markReady);
    video.addEventListener("timeupdate", syncFromVideo);

    if (video.readyState >= 2) markReady();
    tryPlay();

    const fallbackId = window.setInterval(() => {
      if (!video.paused) return;
      setMobileStageIdx((prev) => {
        const next = (prev + 1) % STAGES.length;
        if (mobileBarRef.current) {
          mobileBarRef.current.style.transform = `scaleX(${(next + 1) / STAGES.length})`;
        }
        return next;
      });
    }, 2600);

    return () => {
      window.clearInterval(fallbackId);
      video.removeEventListener("canplay", markReady);
      video.removeEventListener("playing", markReady);
      video.removeEventListener("timeupdate", syncFromVideo);
    };
  }, [mobileCinematic]);

  useGSAP(
    () => {
      if (reducedMotion) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.from("[data-hero-in]", {
          y: 24,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          delay: 0.15,
        });
      });

      mm.add("(max-width: 767px)", () => {
        if (mobileImgRef.current) {
          gsap.fromTo(
            mobileImgRef.current,
            { scale: 1.08, opacity: 0.85 },
            { scale: 1, opacity: 1, duration: 1.2, ease: "power3.out" },
          );
        }
        gsap.from("[data-mobile-line]", {
          yPercent: 105,
          opacity: 0,
          duration: 0.85,
          ease: "power4.out",
          stagger: 0.1,
          delay: 0.08,
        });
        gsap.from("[data-mobile-hero-in]", {
          y: 18,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.07,
          delay: 0.18,
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  useGSAP(
    () => {
      if (!interactive || !sectionRef.current) return;
      const q = gsap.utils.selector(sectionRef);

      const st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          targetProgressRef.current = self.progress;
        },
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.4,
        },
      });

      tl.to(q("[data-scroll-cue]"), { autoAlpha: 0, y: 8, duration: 0.07 }, 0.02);
      tl.to(q("[data-hero-copy]"), { autoAlpha: 0, y: -36, duration: 0.12 }, 0.14);
      tl.to(q("[data-hero-scrim]"), { autoAlpha: 0.15, duration: 0.14 }, 0.14);
      tl.fromTo(q("[data-stages]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.06 }, 0.25);

      const stageItems = q("[data-stage-item]");
      stageItems.forEach((el, idx) => {
        const start = 0.26 + idx * 0.095;
        const end = start + 0.095;
        tl.fromTo(el, { opacity: 0.42 }, { opacity: 1, duration: 0.03 }, start);
        if (idx < stageItems.length - 1) {
          tl.to(el, { opacity: 0.45, duration: 0.03 }, end);
        }
      });

      tl.to(q("[data-stages]"), { autoAlpha: 0, y: -12, duration: 0.05 }, 0.74);
      tl.fromTo(q("[data-final]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.8);
      tl.fromTo(q("[data-bar]"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);

      return () => {
        st.kill();
      };
    },
    { scope: sectionRef, dependencies: [interactive] },
  );

  return (
    <section
      ref={sectionRef}
      aria-label="The Studio R — Home Interiors"
      className={interactive ? "relative bg-navy-deep md:h-[340vh]" : "relative bg-navy-deep"}
    >
      {/* Dedicated Mobile Hero (< 768px) */}
      <div
        ref={mobileHeroRef}
        className="relative flex min-h-svh flex-col justify-end overflow-hidden bg-navy-deep pt-[4.75rem] pb-6 md:hidden"
      >
        <div
          ref={mobileImgRef}
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          {content.photo && (
            <Image
              src={content.photo}
              alt="Completed luxury architectural residence by Studio R"
              fill
              preload
              sizes="(max-width: 767px) 100vw, 1px"
              className="object-cover object-[64%_32%]"
            />
          )}
          {mobileCinematic && heroVideoSrc && (
            <video
              ref={mobileVideoRef}
              src={heroVideoSrc}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-[60%_38%] transition-opacity duration-700 ${
                mobileVideoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </div>

        {/* Deep Navy vertical scrims */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/75 to-navy-deep/20"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy-deep/60 to-transparent"
          aria-hidden="true"
        />

        {/* Top-left badge & live construction stage indicator */}
        <div className="wrap relative z-10 mb-auto pt-3">
          <div className="flex flex-col items-start gap-2.5">
            <p
              data-mobile-hero-in
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-navy/70 px-3 py-1 text-[0.7rem] font-medium text-white backdrop-blur-md"
            >
              <span className="size-1.5 rounded-full bg-white" aria-hidden="true" />
              The Studio R — Home Interiors
            </p>

            {!reducedMotion && (
              <div
                data-mobile-hero-in
                className="w-full max-w-[290px] rounded-xl border border-white/20 bg-navy-deep/75 px-3.5 py-2.5 backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-2 text-[0.7rem]">
                  <span className="font-mono font-semibold text-slate-light">
                    Stage {STAGES[mobileStageIdx].step} / 0{STAGES.length}
                  </span>
                  <span className="truncate font-medium text-white">
                    {STAGES[mobileStageIdx].title}
                  </span>
                </div>
                <div className="mt-1.5 h-0.5 w-full overflow-hidden rounded-full bg-white/15" aria-hidden="true">
                  <div
                    ref={mobileBarRef}
                    className="h-full origin-left scale-x-0 bg-white transition-transform duration-300 ease-out"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lower Editorial Anchor */}
        <div className="wrap relative z-10 mt-8">
          <h1 className="font-serif text-[clamp(2.25rem,10.8vw,3.35rem)] leading-[0.98] font-normal tracking-[-0.02em] text-white">
            <span className="block overflow-hidden pb-0.5">
              <span data-mobile-line className="block">
                {heroLine1}
              </span>
            </span>
            {heroLine2 && (
              <span className="block overflow-hidden pb-1">
                <span data-mobile-line className="block">
                  {heroLine2 === "to grandeur." ? (
                    <>
                      to <span className="italic font-normal text-slate-light">grandeur.</span>
                    </>
                  ) : (
                    heroLine2
                  )}
                </span>
              </span>
            )}
          </h1>

          <p
            data-mobile-hero-in
            className="mt-3 max-w-[34ch] text-[0.92rem] leading-[1.55] text-white/85"
          >
            {content.description}
          </p>

          <div
            data-mobile-hero-in
            className="mt-5 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2"
          >
            <Button href="/start-your-project" variant="light" className="min-h-12 w-full justify-center px-4 text-sm">
              Start your project
            </Button>
            <Button
              href="/projects"
              variant="outline"
              icon={false}
              className="min-h-12 w-full justify-center border-white/35 bg-white/10 px-4 text-sm text-white backdrop-blur-sm hover:border-white/65 hover:bg-white/20"
            >
              Explore our work
            </Button>
          </div>

          <ul
            data-mobile-hero-in
            className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/15 pt-3.5 text-[0.78rem] text-white/85"
          >
            {POINTS.map((p) => (
              <li key={p} className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 shrink-0 text-slate-light" strokeWidth={2.5} />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Desktop & Tablet Hero (>= 768px) */}
      <div
        className={
          interactive
            ? "sticky top-0 hidden h-svh min-h-[600px] overflow-hidden bg-navy-deep md:block"
            : "relative hidden min-h-svh items-center overflow-hidden bg-navy-deep pt-24 pb-12 md:flex"
        }
      >
        <div className="pointer-events-none absolute inset-0">
          {content.photo && (
            <Image
              src={content.photo}
              alt="Completed luxury architectural residence by Studio R"
              fill
              preload
              sizes="(min-width: 768px) 100vw, 1px"
              className="object-cover"
            />
          )}
        </div>

        {interactive && heroVideoSrc && (
          <video
            ref={videoRef}
            src={heroVideoSrc}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Deep Navy atmospheric scrims */}
        <div
          data-hero-scrim
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy-deep/90 via-navy-deep/55 to-transparent"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-navy-deep/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-navy-deep/80 via-navy-deep/30 to-transparent" />

        {/* Opening hero copy */}
        <div data-hero-copy className={interactive ? "absolute inset-0 flex items-center" : "relative z-10 w-full"}>
          <div className={interactive ? "wrap pt-16" : "wrap"}>
            <div className="max-w-xl">
              <p
                data-hero-in
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-navy/70 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md sm:text-sm"
              >
                <span className="size-2 rounded-full bg-white" /> The Studio R — Home Interiors
              </p>
              <h1 data-hero-in className="type-xl mt-5 text-white sm:mt-6">
                {heroLine1}
                {heroLine2 && (
                  <>
                    <br />
                    {heroLine2}
                  </>
                )}
              </h1>
              <p data-hero-in className="lede mt-4 max-w-md text-white/88 sm:mt-6">
                {content.description}
              </p>
              <div data-hero-in className="mt-6 flex flex-wrap gap-3 sm:mt-8">
                <Button href="/start-your-project" variant="light">
                  Start your project
                </Button>
                <Button
                  href="/projects"
                  variant="outline"
                  icon={false}
                  className="border-white/35 bg-white/10 text-white backdrop-blur-sm hover:border-white/65 hover:bg-white/20"
                >
                  Explore our work
                </Button>
              </div>
              <ul
                data-hero-in
                className="mt-8 flex flex-col gap-2 text-[0.95rem] text-white/88 sm:flex-row sm:flex-wrap sm:gap-x-6"
              >
                {POINTS.map((p) => (
                  <li key={p} className="inline-flex items-center gap-2">
                    <Check className="size-4 text-slate-light" strokeWidth={2.5} /> {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {interactive && (
          <>
            <div
              data-stages
              className="invisible absolute inset-x-0 bottom-8 md:inset-x-auto md:top-1/2 md:right-8 md:bottom-auto md:-translate-y-1/2 lg:right-12"
            >
              <div className="mx-4 rounded-2xl border border-white/20 bg-navy-deep/85 p-5 text-white shadow-[0_24px_60px_-24px_rgba(8,41,91,0.7)] backdrop-blur-md md:mx-0 md:w-80">
                <p className="text-xs font-semibold tracking-[0.06em] text-slate-light">
                  From ground to grandeur
                </p>
                <p className="mt-1 font-serif text-2xl text-white">How it comes together</p>
                <ol className="mt-4 hidden flex-col md:flex">
                  {STAGES.map((stage) => (
                    <li
                      key={stage.step}
                      data-stage-item
                      className="flex items-start gap-3 border-t border-white/15 py-2.5 opacity-45"
                    >
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
                        {stage.step}
                      </span>
                      <span>
                        <span className="block text-[0.95rem] font-semibold text-white">{stage.title}</span>
                        <span className="block text-xs text-slate-light">{stage.discipline}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-2 text-sm text-slate-light md:hidden">
                  Blueprint, foundation, structural frame, slabs, glass &amp; stone — built under one roof.
                </p>
              </div>
            </div>

            <div data-final className="invisible absolute inset-x-0 bottom-10">
              <div className="wrap">
                <div className="max-w-md rounded-2xl border border-white/20 bg-navy-deep/85 p-6 text-white shadow-[0_24px_60px_-24px_rgba(8,41,91,0.7)] backdrop-blur-md">
                  <p className="text-xs font-semibold tracking-[0.06em] text-slate-light">The Studio R</p>
                  <p className="mt-1 font-serif text-2xl text-white sm:text-3xl">{content.finalHeading}</p>
                  <p className="mt-2 text-[0.95rem] text-slate-light">
                    {content.finalDescription}
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15" aria-hidden="true">
              <div data-bar className="h-full origin-left bg-white" />
            </div>
            <p
              data-scroll-cue
              data-hero-in
              className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 text-sm font-medium text-white/85 lg:block"
            >
              Scroll to watch it rise ↓
            </p>
          </>
        )}
      </div>
    </section>
  );
}
