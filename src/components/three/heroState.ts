import * as THREE from "three";

/**
 * Mutable, render-loop-friendly state shared between the scroll system (GSAP)
 * and the R3F scene. Never stored in React state to avoid re-renders per frame.
 */
export const heroState = {
  /** Scroll progress through the pinned hero, 0 → 1. */
  scroll: 0,
  /** Seconds elapsed in the opening film. */
  intro: 0,
  /** Normalised pointer, -1 → 1. */
  pointer: { x: 0, y: 0 },
  ready: false,
};

/** Shared shader uniforms — one object, referenced by every patched material. */
export const uniforms = {
  uReal: { value: 0 }, // 0 = clay/blueprint model, 1 = realistic materials
  uBuildY: { value: -2 }, // construction front height (world Y)
  uDraw: { value: 0 }, // blueprint line drawing progress
  uLineOpacity: { value: 1 },
  uClay: { value: new THREE.Color("#f1ede6") },
  uEdge: { value: new THREE.Color("#c88a4a") },
  uGrid: { value: 0 },
};

/** Opening film timings (seconds). */
export const INTRO = {
  ambient: [0, 0.6],
  draw: [0.2, 2.0],
  build: [1.5, 3.8],
  real: [3.4, 4.8],
  camera: [0, 5.2],
  textAt: 0.3,
  end: 5.2,
} as const;

export const range = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
