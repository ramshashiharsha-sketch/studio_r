"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { heroState, INTRO, range } from "./heroState";

/** Fine construction dust drifting through the light — the only ambient motion in the scene. */
export function ParticleField({ count = 500 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    // deterministic pseudo-random so the field is identical across renders
    let s = 1234567;
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 60;
      pos[i * 3 + 1] = rand() * 18;
      pos[i * 3 + 2] = (rand() - 0.5) * 50;
      seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uPixel: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float aSeed; uniform float uTime; uniform float uPixel; varying float vA;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.08 + aSeed * 40.0) * 1.6;
          p.y = mod(p.y + uTime * (0.05 + aSeed * 0.12), 18.0);
          p.z += cos(uTime * 0.06 + aSeed * 30.0) * 1.2;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (1.2 + aSeed * 2.4) * uPixel * (24.0 / -mv.z);
          vA = 0.35 + aSeed * 0.65;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity; varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(vec3(0.95, 0.86, 0.74), (1.0 - d * 2.0) * vA * uOpacity);
        }`,
    });
    return { geometry: g, material: m };
  }, [count]);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPixel.value = state.gl.getPixelRatio();
    material.uniforms.uOpacity.value = range(heroState.intro, INTRO.ambient[0], INTRO.ambient[1]) * 0.55;
  });

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}
