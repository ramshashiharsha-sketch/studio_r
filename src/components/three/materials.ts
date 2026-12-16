import * as THREE from "three";
import { uniforms } from "./heroState";

/* ---------------------------------------------------------------------------
 * Procedural textures (generated once, small, no network requests)
 * ------------------------------------------------------------------------- */

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat: [number, number]) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  return t;
}

function noise(g: CanvasRenderingContext2D, s: number, amp: number) {
  const img = g.getImageData(0, 0, s, s);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amp;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
}

export function makeTextures(size = 256) {
  const concrete = canvasTexture(
    size,
    (g, s) => {
      g.fillStyle = "#b0a99f";
      g.fillRect(0, 0, s, s);
      noise(g, s, 20);
      for (let i = 0; i < 40; i++) {
        g.fillStyle = `rgba(50,45,40,${Math.random() * 0.06})`;
        g.beginPath();
        g.arc(Math.random() * s, Math.random() * s, 6 + Math.random() * 40, 0, 7);
        g.fill();
      }
      // formwork tie-holes and panel joints
      g.strokeStyle = "rgba(0,0,0,0.12)";
      g.strokeRect(0, 0, s, s / 2);
      g.strokeRect(0, s / 2, s, s / 2);
    },
    [1, 1],
  );
  const stone = canvasTexture(
    size,
    (g, s) => {
      g.fillStyle = "#c8bcaa";
      g.fillRect(0, 0, s, s);
      noise(g, s, 14);
      for (let y = 0; y < s; y += s / 8) {
        g.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.05})`;
        g.fillRect(0, y, s, 1.5);
        g.fillStyle = `rgba(255,240,220,${Math.random() * 0.06})`;
        g.fillRect(0, y + 3, s, s / 16);
      }
    },
    [1, 1],
  );
  const timber = canvasTexture(
    size,
    (g, s) => {
      g.fillStyle = "#6f5139";
      g.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 2) {
        g.fillStyle = `rgba(30,15,0,${Math.random() * 0.18})`;
        g.fillRect(x, 0, 1, s);
      }
    },
    [1, 1],
  );
  return { concrete, stone, timber };
}

/* ---------------------------------------------------------------------------
 * Material patch: clay → real, ground-up construction front, edge glow
 * ------------------------------------------------------------------------- */

export function patchMaterial<T extends THREE.MeshStandardMaterial>(mat: T, opts: { emissiveFromReal?: boolean } = {}): T {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      uReal: uniforms.uReal,
      uBuildY: uniforms.uBuildY,
      uClay: uniforms.uClay,
      uEdge: uniforms.uEdge,
    });
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBW;")
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vec4 bwp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          bwp = instanceMatrix * bwp;
        #endif
        vBW = (modelMatrix * bwp).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vBW;
        uniform float uReal;
        uniform float uBuildY;
        uniform vec3 uClay;
        uniform vec3 uEdge;`,
      )
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vBW.y > uBuildY) discard;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(uClay, diffuseColor.rgb, uReal);")
      .replace(
        "#include <metalnessmap_fragment>",
        "#include <metalnessmap_fragment>\nmetalnessFactor *= uReal;\nroughnessFactor = mix(0.9, roughnessFactor, uReal);",
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        ${opts.emissiveFromReal === false ? "" : "totalEmissiveRadiance *= uReal;"}
        float bEdge = 1.0 - smoothstep(0.0, 0.22, uBuildY - vBW.y);
        totalEmissiveRadiance += uEdge * bEdge * (1.0 - uReal) * 1.6;`,
      );
  };
  mat.customProgramCacheKey = () => `studior-${mat.type}-${mat.name}`;
  return mat;
}

export type MaterialKey = "concrete" | "concreteDark" | "stone" | "glass" | "steel" | "timber" | "interior" | "water" | "foliage" | "plaster";

export function makeMaterials(quality: "high" | "medium") {
  const tex = makeTextures(quality === "high" ? 512 : 256);
  const m: Record<MaterialKey, THREE.MeshStandardMaterial> = {
    concrete: new THREE.MeshStandardMaterial({ name: "concrete", map: tex.concrete, roughness: 0.92, color: "#d9d3ca" }),
    concreteDark: new THREE.MeshStandardMaterial({ name: "concreteDark", map: tex.concrete, roughness: 0.9, color: "#77726b" }),
    stone: new THREE.MeshStandardMaterial({ name: "stone", map: tex.stone, roughness: 0.72 }),
    plaster: new THREE.MeshStandardMaterial({ name: "plaster", color: "#e6e1d8", roughness: 0.85 }),
    glass: new THREE.MeshStandardMaterial({ name: "glass", color: "#26313a", metalness: 0.85, roughness: 0.04, envMapIntensity: 1.6, transparent: true, opacity: 0.42 }),
    steel: new THREE.MeshStandardMaterial({ name: "steel", color: "#2a2a2a", metalness: 0.8, roughness: 0.38 }),
    timber: new THREE.MeshStandardMaterial({ name: "timber", map: tex.timber, roughness: 0.65 }),
    interior: new THREE.MeshStandardMaterial({ name: "interior", color: "#2b2118", emissive: "#ffc58a", emissiveIntensity: 0.7, roughness: 0.9 }),
    water: new THREE.MeshStandardMaterial({ name: "water", color: "#1d2a30", metalness: 0.9, roughness: 0.03, envMapIntensity: 1.8 }),
    foliage: new THREE.MeshStandardMaterial({ name: "foliage", color: "#2f3a2c", roughness: 0.95, flatShading: true }),
  };
  (Object.keys(m) as MaterialKey[]).forEach((k) => patchMaterial(m[k]));
  return { materials: m, textures: tex };
}

/* ---------------------------------------------------------------------------
 * Blueprint line material — strokes draw themselves bottom-up
 * ------------------------------------------------------------------------- */

export function makeLineMaterial(color = "#4a3b2c") {
  return new THREE.ShaderMaterial({
    uniforms: {
      uDraw: uniforms.uDraw,
      uOpacity: uniforms.uLineOpacity,
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: /* glsl */ `
      attribute float aT;
      attribute float aOrder;
      varying float vT;
      varying float vOrder;
      void main() {
        vT = aT; vOrder = aOrder;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDraw;
      uniform float uOpacity;
      uniform vec3 uColor;
      varying float vT;
      varying float vOrder;
      void main() {
        float local = clamp((uDraw * 1.25 - vOrder) / 0.25, 0.0, 1.0);
        if (vT > local) discard;
        float tip = smoothstep(0.15, 0.0, local - vT) * (1.0 - step(1.0, local));
        vec3 c = mix(uColor, vec3(0.78, 0.54, 0.29), tip);
        gl_FragColor = vec4(c, uOpacity * (0.6 + tip * 0.4));
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}
