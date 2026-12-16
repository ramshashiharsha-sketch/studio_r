"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface MobileSnapSliderProps {
  /** Accessible label for the carousel region. */
  label: string;
  /** Total number of slides. */
  count: number;
  /** Visual surface theme. */
  tone?: "light" | "dark";
  /** Optional titles per slide to display a "Next: <title>" preview cue. */
  nextLabels?: string[];
  /** Optional swipe hint shown alongside the progress rail. */
  swipeCue?: string;
  /** Optional callback when the centered/leading slide changes. */
  onActiveChange?: (index: number) => void;
  /** Interval in ms between automatic slide advances (default 3400ms). */
  autoplayDelay?: number;
  /** When true, scrolls continuously non-stop right-to-left instead of pausing per slide. */
  continuous?: boolean;
  /** Continuous scroll speed in pixels per second (default 36). */
  speed?: number;
  /** Additional classes for the outer wrapper. */
  className?: string;
  /** Additional classes for the horizontal scroll rail. */
  railClassName?: string;
  children: ReactNode;
}

/**
 * Touch-first, auto-advancing horizontal scroll-snap gallery for mobile and tablet.
 */
export function MobileSnapSlider({
  label,
  count,
  tone = "light",
  nextLabels,
  swipeCue = "Swipe",
  onActiveChange,
  autoplayDelay = 3400,
  continuous = false,
  speed = 36,
  className,
  railClassName,
  children,
}: MobileSnapSliderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const timerRef = useRef<number | null>(null);
  const resumeTimerRef = useRef<number | null>(null);
  const isAnimatingRef = useRef(false);

  const [active, setActive] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  const isDark = tone === "dark";

  const renderedSlides = useMemo(() => {
    const items = Children.toArray(children);
    if (items.length <= 1) return items;
    const first = items[0];
    if (isValidElement(first)) {
      return [
        ...items,
        cloneElement(first as ReactElement<Record<string, unknown>>, {
          key: "__loop-clone",
          "aria-hidden": true,
          inert: true,
        }),
      ];
    }
    return items;
  }, [children]);

  const stopTween = useCallback(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
      tweenRef.current = null;
    }
    isAnimatingRef.current = false;
    if (railRef.current) {
      railRef.current.style.scrollSnapType = "";
    }
  }, []);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const getPadLeft = (rail: HTMLElement) => parseFloat(getComputedStyle(rail).paddingLeft) || 0;

  const updateActiveFromScroll = useCallback(() => {
    const rail = railRef.current;
    if (!rail || count <= 0) return;
    const slides = Array.from(rail.children) as HTMLElement[];
    if (!slides.length) return;

    const padLeft = getPadLeft(rail);
    const targetLeft = rail.scrollLeft + padLeft;

    let closestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < slides.length; i++) {
      const diff = Math.abs(slides[i].offsetLeft - targetLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }

    if (!isAnimatingRef.current && count > 1 && closestIdx >= count) {
      rail.scrollLeft = 0;
      closestIdx = 0;
    }

    const normalized = closestIdx % count;
    setActive(normalized);
  }, [count]);

  useEffect(() => {
    onActiveChange?.(active);
  }, [active, onActiveChange]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        updateActiveFromScroll();
      });
    };

    rail.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      rail.removeEventListener("scroll", onScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [updateActiveFromScroll]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.2 },
    );
    observer.observe(root);

    const onVisChange = () => {
      if (document.visibilityState !== "visible") {
        stopTween();
      }
    };
    document.addEventListener("visibilitychange", onVisChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [stopTween]);

  const pauseForInteraction = useCallback(() => {
    stopTween();
    clearTimers();
    setIsPaused(true);
  }, [stopTween, clearTimers]);

  const scheduleResume = useCallback(() => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false);
    }, 2800);
  }, []);

  const animateToSlide = useCallback(
    (targetIdx: number, isAuto = false) => {
      const rail = railRef.current;
      if (!rail || count <= 1) return;
      const slides = Array.from(rail.children) as HTMLElement[];
      const targetEl = slides[targetIdx];
      if (!targetEl) return;

      const padLeft = getPadLeft(rail);
      const destLeft = Math.max(0, targetEl.offsetLeft - padLeft);

      if (reducedMotion) {
        const wrapped = targetIdx >= count ? 0 : targetIdx;
        const wrappedEl = slides[wrapped];
        rail.scrollLeft = wrappedEl ? Math.max(0, wrappedEl.offsetLeft - padLeft) : 0;
        setActive(wrapped);
        return;
      }

      stopTween();
      isAnimatingRef.current = true;
      rail.style.scrollSnapType = "none";

      tweenRef.current = gsap.to(rail, {
        scrollLeft: destLeft,
        duration: isAuto ? 0.9 : 0.65,
        ease: "power2.inOut",
        onComplete: () => {
          isAnimatingRef.current = false;
          if (targetIdx >= count) {
            rail.scrollLeft = 0;
            setActive(0);
          } else {
            setActive(targetIdx);
          }
          rail.style.scrollSnapType = "";
          tweenRef.current = null;
        },
        onInterrupt: () => {
          isAnimatingRef.current = false;
          rail.style.scrollSnapType = "";
          tweenRef.current = null;
        },
      });
    },
    [count, reducedMotion, stopTween],
  );

  useEffect(() => {
    if (continuous || reducedMotion || !isVisible || isPaused || count <= 1) return;

    timerRef.current = window.setTimeout(() => {
      if (document.visibilityState === "visible") {
        animateToSlide(active + 1, true);
      }
    }, autoplayDelay);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [active, animateToSlide, autoplayDelay, continuous, count, isPaused, isVisible, reducedMotion]);

  useEffect(() => {
    if (!continuous || reducedMotion || !isVisible || isPaused || count <= 1) return;

    const rail = railRef.current;
    if (!rail) return;

    const slides = Array.from(rail.children) as HTMLElement[];
    const cloneEl = slides[count];
    if (!cloneEl) return;

    const padLeft = getPadLeft(rail);
    const loopWidth = cloneEl.offsetLeft - padLeft;
    if (loopWidth <= 0) return;

    let rafId = 0;
    let lastTime = performance.now();
    let exactScroll = rail.scrollLeft;

    isAnimatingRef.current = true;
    rail.style.scrollSnapType = "none";

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (document.visibilityState === "visible") {
        exactScroll += speed * dt;
        if (exactScroll >= loopWidth) {
          exactScroll -= loopWidth;
        }
        rail.scrollLeft = exactScroll;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      isAnimatingRef.current = false;
      rail.style.scrollSnapType = "";
    };
  }, [continuous, count, isPaused, isVisible, reducedMotion, speed]);

  useEffect(() => {
    return () => {
      stopTween();
      clearTimers();
    };
  }, [stopTween, clearTimers]);

  const handleManualNav = (idx: number) => {
    pauseForInteraction();
    const wrapped = ((idx % count) + count) % count;
    animateToSlide(wrapped, false);
    scheduleResume();
  };

  const nextTitle = nextLabels ? nextLabels[(active + 1) % count] : undefined;
  const progressPct = count > 1 ? ((active + 1) / count) * 100 : 100;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("relative", className)}
    >
      <div
        ref={railRef}
        onTouchStart={pauseForInteraction}
        onTouchEnd={scheduleResume}
        onTouchCancel={scheduleResume}
        onPointerDown={(e) => {
          if (e.pointerType !== "touch") pauseForInteraction();
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "touch") scheduleResume();
        }}
        onMouseEnter={pauseForInteraction}
        onMouseLeave={scheduleResume}
        className={cn(
          "flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-8",
          railClassName,
        )}
      >
        {renderedSlides}
      </div>

      {count > 1 && (
        <div className="wrap mt-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span
                className={cn(
                  "shrink-0 font-mono text-xs tracking-[0.14em] tabular-nums",
                  isDark ? "text-white" : "text-navy-deep",
                )}
              >
                {String(active + 1).padStart(2, "0")}
                <span className={isDark ? "text-slate-light/60" : "text-muted/60"}>
                  {" "}
                  / {String(count).padStart(2, "0")}
                </span>
              </span>

              <div
                className={cn(
                  "relative h-px flex-1 overflow-hidden",
                  isDark ? "bg-white/20" : "bg-grey-border",
                )}
                aria-hidden="true"
              >
                <div
                  className={cn(
                    "h-full transition-[width] duration-300 ease-[var(--ease-out-soft)]",
                    isDark ? "bg-white" : "bg-navy",
                  )}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {nextTitle ? (
                <button
                  type="button"
                  onClick={() => handleManualNav(active + 1)}
                  className={cn(
                    "hidden truncate text-xs font-medium tracking-wide transition-colors sm:inline-block",
                    isDark ? "text-slate-light hover:text-white" : "text-muted hover:text-navy",
                  )}
                >
                  Next: {nextTitle} →
                </button>
              ) : (
                <span
                  className={cn(
                    "shrink-0 font-mono text-[0.68rem] tracking-[0.08em]",
                    isDark ? "text-slate-light/80" : "text-muted",
                  )}
                >
                  {swipeCue}
                </span>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleManualNav(active - 1)}
                aria-label={`Previous ${label}`}
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl border transition-colors",
                  isDark
                    ? "border-white/25 text-white hover:bg-white hover:text-navy"
                    : "border-navy/20 text-navy hover:bg-navy hover:text-white",
                )}
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => handleManualNav(active + 1)}
                aria-label={`Next ${label}`}
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl border transition-colors",
                  isDark
                    ? "border-white/25 text-white hover:bg-white hover:text-navy"
                    : "border-navy/20 text-navy hover:bg-navy hover:text-white",
                )}
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" role="tablist" aria-label={`${label} slides`}>
              {Array.from({ length: count }).map((_, idx) => {
                const isActive = idx === active;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => handleManualNav(idx)}
                    className="flex h-6 items-center px-0.5"
                  >
                    <span
                      className={cn(
                        "block h-1 rounded-full transition-all duration-300",
                        isActive
                          ? cn("w-6", isDark ? "bg-white" : "bg-navy")
                          : cn("w-1.5", isDark ? "bg-white/30" : "bg-navy/20"),
                      )}
                    />
                  </button>
                );
              })}
            </div>
            {nextTitle && (
              <button
                type="button"
                onClick={() => handleManualNav(active + 1)}
                className={cn(
                  "max-w-[60%] truncate text-[0.72rem] font-medium tracking-wide sm:hidden",
                  isDark ? "text-slate-light" : "text-muted",
                )}
              >
                Next: {nextTitle} →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
