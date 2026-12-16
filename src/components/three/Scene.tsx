"use client";

import * as THREE from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO } from "@react-three/postprocessing";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { HeroBuilding } from "./HeroBuilding";
import { CameraController } from "./CameraController";
import { heroState, INTRO, range, smooth, uniforms } from "./heroState";

export const HERO_READY_EVENT = "studior:hero-ready";

/** Neutral studio environment for glass/water reflections — generated locally, no HDR download. */
function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  useFrame(({ scene }) => {
    scene.environmentIntensity = 0.4;
  });
  return null;
}

function Lights({ shadows, shadowSize }: { shadows: boolean; shadowSize: number }) {
  const key = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const warm = useMemo(() => new THREE.Color("#ffe1bd"), []);
  const neutral = useMemo(() => new THREE.Color("#fff8ee"), []);

  useFrame(() => {
    const t = heroState.intro;
    const amb = smooth(range(t, INTRO.ambient[0], INTRO.ambient[1]));
    const build = smooth(range(t, INTRO.build[0], INTRO.build[0] + 1.2));
    const real = uniforms.uReal.value;
    if (hemi.current) hemi.current.intensity = amb * 0.75 - real * 0.15;
    if (key.current) {
      key.current.intensity = 0.6 + build * 1.3 + real * 1.9;
      key.current.color.copy(neutral).lerp(warm, real);
    }
    if (rim.current) rim.current.intensity = amb * 0.5 + real * 0.4;
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#fdfbf7", "#cbbfae", 0]} />
      <directionalLight
        ref={key}
        position={[34, 16, 22]}
        intensity={0}
        castShadow={shadows}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-near={1}
        shadow-camera-far={120}
      />
      <directionalLight ref={rim} position={[-30, 12, -26]} color="#dfe8f2" intensity={0} />
    </>
  );
}

/** Advances the opening film; fast-forwards if the visitor starts scrolling early. */
function IntroClock() {
  const fired = useRef(false);
  useFrame((_, dt) => {
    const speed = heroState.scroll > 0.004 ? 6 : 1;
    heroState.intro = Math.min(INTRO.end + 1, heroState.intro + Math.min(dt, 0.1) * speed);
    if (!fired.current && heroState.intro >= INTRO.textAt) {
      fired.current = true;
      heroState.ready = true;
      window.dispatchEvent(new Event(HERO_READY_EVENT));
    }
  });
  return null;
}

export interface SceneProps {
  quality: "high" | "medium";
  active: boolean;
}

export default function Scene({ quality, active }: SceneProps) {
  const high = quality === "high";
  const [dpr, setDpr] = useState<number>(high ? 1.5 : 1.15);
  const [fx, setFx] = useState(high);

  useEffect(() => {
    // fresh film each time the scene mounts (e.g. returning to the homepage)
    heroState.intro = 0;
    heroState.ready = false;
    if (process.env.NODE_ENV !== "production") (window as unknown as { __hero: typeof heroState }).__hero = heroState;
  }, []);

  return (
    <Canvas
      className="!absolute inset-0"
      dpr={dpr}
      shadows={high ? { type: THREE.PCFShadowMap } : false}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: !high, powerPreference: "high-performance", stencil: false, alpha: false }}
      camera={{ fov: 32, near: 0.5, far: 320, position: [44, 2.2, 64] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.95;
      }}
      aria-hidden
    >
      <color attach="background" args={["#efeae2"]} />
      <fog attach="fog" args={["#efeae2", 90, 260]} />
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1);
          setFx(false);
        }}
      />
      <StudioEnvironment />
      <Lights shadows={high} shadowSize={2048} />
      <HeroBuilding quality={quality} shadows={high} />
      <CameraController parallax={high} />
      <IntroClock />
      {fx && (
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <N8AO halfRes aoRadius={1.6} intensity={2.2} distanceFalloff={0.8} quality="performance" />
          <Bloom mipmapBlur luminanceThreshold={0.95} luminanceSmoothing={0.1} intensity={0.25} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
