"use client";

import { useEffect, useState } from "react";

export type DeviceTier = "high" | "medium" | "low";

/**
 * Coarse capability estimate used to scale the 3D scene.
 * low    → static fallback (reduced motion, very weak device, or no WebGL)
 * medium → simplified scene (phones / tablets / mid hardware)
 * high   → full scene
 */
export function useDeviceTier(): DeviceTier | null {
  const [tier, setTier] = useState<DeviceTier | null>(null);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cores = nav.hardwareConcurrency ?? 4;
    const mem = nav.deviceMemory ?? 4;
    const saveData = nav.connection?.saveData ?? false;
    const small = window.innerWidth < 768;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }

    let t: DeviceTier = "high";
    if (!webgl || reduced || saveData || cores <= 2 || mem <= 2) t = "low";
    else if (small || coarse || cores <= 4 || mem <= 4) t = "medium";
    // QA override: ?tier=high|medium|low
    const forced = new URLSearchParams(window.location.search).get("tier");
    if (forced === "high" || forced === "medium" || forced === "low") t = forced;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off capability probe on mount
    setTier(t);
  }, []);

  return tier;
}
