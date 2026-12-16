"use client";

import * as THREE from "three";
import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { easeInOut, heroState, INTRO, range } from "./heroState";

type Key = { p: number; pos: [number, number, number]; target: [number, number, number]; fov: number };

/**
 * Scroll-scripted camera path. Each key is a deliberate architectural view:
 * approach → front elevation → side & core detail → exploded axonometric → eye-level arrival.
 */
const SCROLL_KEYS: Key[] = [
  { p: 0.0, pos: [31, 7, 42], target: [1.5, 4.6, 0], fov: 36 },
  { p: 0.14, pos: [4, 4.2, 36], target: [2, 4.6, 0], fov: 34 }, // front elevation, moving forward
  { p: 0.28, pos: [-24, 4.5, 17], target: [-2, 4.2, 0], fov: 36 }, // orbit to the west — stone wall & core
  { p: 0.38, pos: [-19, 6, 16], target: [-7, 4.6, 1.5], fov: 34 }, // closer: core, stone and slab edges
  { p: 0.54, pos: [40, 30, 56], target: [-1, 17, 0], fov: 40 }, // pull back: exploded axonometric
  { p: 0.68, pos: [52, 24, 14], target: [-1, 17, 0], fov: 40 }, // orbit the exploded stack
  { p: 0.82, pos: [17, 2.6, 25], target: [2.5, 4.2, 0], fov: 34 }, // reassembled, eye level
  { p: 1.0, pos: [13, 2.6, 22], target: [2, 3.8, 0], fov: 32 }, // settle at eye level
];

const INTRO_FROM: Key = { p: 0, pos: [44, 2.2, 64], target: [0, 3, 0], fov: 32 };

export function CameraController({ parallax = true }: { parallax?: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;

  const { posCurve, targetCurve } = useMemo(
    () => ({
      posCurve: new THREE.CatmullRomCurve3(SCROLL_KEYS.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal"),
      targetCurve: new THREE.CatmullRomCurve3(SCROLL_KEYS.map((k) => new THREE.Vector3(...k.target)), false, "centripetal"),
    }),
    [],
  );

  const tmp = useMemo(
    () => ({ pos: new THREE.Vector3(), target: new THREE.Vector3(), from: new THREE.Vector3(), fromT: new THREE.Vector3(), look: new THREE.Vector3(), smoothPos: new THREE.Vector3(...INTRO_FROM.pos), smoothT: new THREE.Vector3(...INTRO_FROM.target), ptr: new THREE.Vector2() }),
    [],
  );

  /** Map scroll progress to curve parameter so each key lands on its p. */
  const curveU = (p: number) => {
    for (let i = 0; i < SCROLL_KEYS.length - 1; i++) {
      const a = SCROLL_KEYS[i], b = SCROLL_KEYS[i + 1];
      if (p <= b.p) {
        const local = easeInOut(range(p, a.p, b.p));
        return (i + local) / (SCROLL_KEYS.length - 1);
      }
    }
    return 1;
  };
  const fovAt = (p: number) => {
    for (let i = 0; i < SCROLL_KEYS.length - 1; i++) {
      const a = SCROLL_KEYS[i], b = SCROLL_KEYS[i + 1];
      if (p <= b.p) return THREE.MathUtils.lerp(a.fov, b.fov, easeInOut(range(p, a.p, b.p)));
    }
    return SCROLL_KEYS[SCROLL_KEYS.length - 1].fov;
  };

  useFrame((state, dt) => {
    const p = heroState.scroll;
    const u = curveU(p);
    posCurve.getPoint(u, tmp.pos);
    targetCurve.getPoint(u, tmp.target);

    // Opening film: slow dolly forward and a quarter-orbit onto the first key.
    const k = easeInOut(range(heroState.intro, INTRO.camera[0], INTRO.camera[1]));
    if (k < 1) {
      tmp.from.set(...INTRO_FROM.pos);
      tmp.fromT.set(...INTRO_FROM.target);
      tmp.pos.lerpVectors(tmp.from, tmp.pos, k);
      tmp.target.lerpVectors(tmp.fromT, tmp.target, k);
    }

    // Portrait screens: pull back along the view direction so the building stays framed.
    const aspect = state.size.width / Math.max(1, state.size.height);
    if (aspect < 1.1) {
      const k = 1 + (1.1 - aspect) * 1.05;
      tmp.pos.sub(tmp.target).multiplyScalar(k).add(tmp.target);
    }

    // Idle breathing at rest + restrained pointer parallax.
    const time = state.clock.elapsedTime;
    const rest = 1 - Math.min(1, p * 12);
    tmp.pos.x += Math.sin(time * 0.15) * 0.6 * rest;
    tmp.pos.y += Math.sin(time * 0.21) * 0.15 * rest;
    if (parallax) {
      tmp.ptr.x += (heroState.pointer.x - tmp.ptr.x) * 0.04;
      tmp.ptr.y += (heroState.pointer.y - tmp.ptr.y) * 0.04;
      tmp.pos.x += tmp.ptr.x * 1.2;
      tmp.pos.y += tmp.ptr.y * 0.5;
    }

    // Critically damped follow so scrubbing never feels steppy.
    const damp = 1 - Math.exp(-dt * 6);
    tmp.smoothPos.lerp(tmp.pos, damp);
    tmp.smoothT.lerp(tmp.target, damp);
    camera.position.copy(tmp.smoothPos);
    camera.lookAt(tmp.smoothT);

    // Wide screens: shift the building right of centre so it sits beside the headline,
    // easing back to centre as the visitor scrolls into the story.
    const wide = aspect > 1.15 ? Math.min(1, (aspect - 1.15) * 2) : 0;
    const shift = wide * (1 - Math.min(1, p / 0.22)) * 6.5;
    if (Math.abs(camera.filmOffset + shift) > 0.01) {
      camera.filmOffset = -shift;
      camera.updateProjectionMatrix();
    }

    const fov = THREE.MathUtils.lerp(INTRO_FROM.fov, fovAt(p), k);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
