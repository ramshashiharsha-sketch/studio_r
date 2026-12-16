"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BuildingStructure, buildArchitecture, LAYERS } from "./BuildingStructure";
import { makeLineMaterial, makeMaterials, patchMaterial } from "./materials";
import { heroState, INTRO, range, smooth, uniforms } from "./heroState";

/** Scroll window in which the building separates into its construction layers. */
export const explodeAt = (p: number) => smooth(range(p, 0.4, 0.54)) * (1 - smooth(range(p, 0.68, 0.8)));

function Landscape({ quality, shadows }: { quality: "high" | "medium"; shadows: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const pts: [number, number, number][] = [
      [-18, 0, -4], [-19.5, 0, 0], [-17.5, 0, 3.5], [-20, 0, 7], [-21, 0, -8],
      [20, 0, -6], [21.5, 0, -2], [19.5, 0, 2], [23, 0, 6], [-6, 0, -10], [-2, 0, -11], [6, 0, -10.5],
    ];
    return quality === "high" ? pts : pts.slice(0, 7);
  }, [quality]);

  const { geometry, material } = useMemo(() => {
    const g = new THREE.ConeGeometry(0.85, 7, 7, 1);
    g.translate(0, 3.5 + 0.4, 0);
    const m = patchMaterial(new THREE.MeshStandardMaterial({ name: "tree", color: "#5f6b4f", roughness: 1, flatShading: true }));
    return { geometry: g, material: m };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    spots.forEach((s, i) => {
      const k = 0.75 + ((i * 37) % 10) / 20;
      dummy.position.set(...s);
      dummy.scale.set(k, k * (0.9 + ((i * 13) % 7) / 14), k);
      dummy.updateMatrix();
      ref.current?.setMatrixAt(i, dummy.matrix);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [spots]);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  return <instancedMesh ref={ref} args={[geometry, material, spots.length]} castShadow={shadows} />;
}

/** Blueprint ground grid that radiates outward from the building in the opening. */
function BlueprintGround() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uGrid: uniforms.uGrid, uReal: uniforms.uReal, uColor: { value: new THREE.Color("#8b5e34") } },
        vertexShader: /* glsl */ `
          varying vec2 vP;
          void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uGrid; uniform float uReal; uniform vec3 uColor; varying vec2 vP;
          float line(float c, float w) { float d = abs(fract(c - 0.5) - 0.5) / fwidth(c); return 1.0 - min(d / w, 1.0); }
          void main() {
            float r = length(vP);
            float minor = max(line(vP.x / 2.0, 0.6), line(vP.y / 2.0, 0.6)) * 0.35;
            float major = max(line(vP.x / 10.0, 1.0), line(vP.y / 10.0, 1.0));
            float g = max(minor, major);
            float reveal = smoothstep(uGrid * 120.0, uGrid * 120.0 - 12.0, r);
            float fade = 1.0 - smoothstep(20.0, 90.0, r);
            float a = g * reveal * fade * mix(0.45, 0.14, uReal);
            if (a < 0.003) discard;
            gl_FragColor = vec4(uColor, a);
          }`,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.005} material={mat} renderOrder={1}>
      <planeGeometry args={[260, 260]} />
    </mesh>
  );
}

export function HeroBuilding({ quality, shadows }: { quality: "high" | "medium"; shadows: boolean }) {
  const { layers } = useMemo(() => buildArchitecture(quality), [quality]);
  const { materials, textures } = useMemo(() => makeMaterials(quality), [quality]);
  const lineMaterial = useMemo(() => makeLineMaterial(), []);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const landscape = useRef<THREE.Group>(null);

  useEffect(
    () => () => {
      layers.forEach((l) => {
        l.meshes.forEach((m) => m.geometry.dispose());
        l.lines.dispose();
      });
      Object.values(materials).forEach((m) => m.dispose());
      Object.values(textures).forEach((t) => t.dispose());
      lineMaterial.dispose();
    },
    [layers, materials, textures, lineMaterial],
  );

  useFrame(() => {
    const t = heroState.intro;
    const p = heroState.scroll;

    uniforms.uGrid.value = smooth(range(t, INTRO.draw[0] - 0.4, INTRO.draw[1]));
    uniforms.uDraw.value = range(t, INTRO.draw[0], INTRO.draw[1]);
    const built = range(t, INTRO.build[0], INTRO.build[1]);
    // once complete, lift the construction front out of the way so exploded layers stay solid
    uniforms.uBuildY.value = built >= 1 ? 1e4 : -0.5 + smooth(built) * 16;
    const real = smooth(range(t, INTRO.real[0], INTRO.real[1]));
    uniforms.uReal.value = real;

    const e = explodeAt(p);
    // lines: strong while drawing, quiet once materials arrive, re-emphasised in exploded view
    uniforms.uLineOpacity.value = THREE.MathUtils.lerp(0.9, 0.0, real) + e * 0.55;

    if (landscape.current) landscape.current.scale.y = Math.max(0.001, smooth(range(real, 0.2, 1)));

    LAYERS.forEach((def, i) => {
      const g = groups.current[i];
      if (g) g.position.y = def.explode * e;
    });
  });

  return (
    <group>
      {layers.map((layer, i) => (
        <BuildingStructure
          key={layer.def.id}
          ref={(g) => {
            groups.current[i] = g;
          }}
          layer={layer}
          materials={materials}
          lineMaterial={lineMaterial}
          shadows={shadows}
        />
      ))}
      <group ref={landscape}>
        <Landscape quality={quality} shadows={shadows} />
      </group>
      <BlueprintGround />
      <mesh rotation-x={-Math.PI / 2} receiveShadow={shadows}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#e6dfd4" roughness={1} />
      </mesh>
    </group>
  );
}
