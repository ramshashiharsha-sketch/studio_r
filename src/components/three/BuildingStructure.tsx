"use client";

import * as THREE from "three";
import { forwardRef, useMemo } from "react";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { MaterialKey } from "./materials";

/* ---------------------------------------------------------------------------
 * An original procedural contemporary residence, described as building
 * elements grouped into the construction layers shown in the exploded view.
 * Units are metres. Ground at y = 0, plinth top at y = 0.6.
 * ------------------------------------------------------------------------- */

export type LayerId = "foundation" | "structure" | "slabs" | "envelope" | "interiors" | "roof";

export interface LayerDef {
  id: LayerId;
  label: string;
  discipline: string;
  /** Vertical offset (m) at full explode. */
  explode: number;
}

export const LAYERS: LayerDef[] = [
  { id: "foundation", label: "Foundation & Plinth", discipline: "Civil Construction", explode: 0 },
  { id: "structure", label: "Columns & Core", discipline: "Structural Engineering", explode: 4 },
  { id: "slabs", label: "Concrete Slabs", discipline: "Civil Construction", explode: 9 },
  { id: "envelope", label: "Glass & Stone Envelope", discipline: "Architecture & Façade", explode: 14.5 },
  { id: "interiors", label: "Interiors & Services", discipline: "Interiors · MEP", explode: 20 },
  { id: "roof", label: "Roof & Pergola", discipline: "Finishing Works", explode: 25 },
];

interface El {
  layer: LayerId;
  mat: MaterialKey;
  s: [number, number, number]; // size
  p: [number, number, number]; // x, bottom y, z
}

const PLINTH = 0.6;
const G = PLINTH; // ground floor level
const L1 = G + 3.6; // first slab bottom
const SLAB = 0.32;
const F1 = L1 + SLAB; // upper floor level
const ROOF = F1 + 3.5; // roof slab bottom

function describe(quality: "high" | "medium"): El[] {
  const e: El[] = [];
  const add = (layer: LayerId, mat: MaterialKey, s: El["s"], p: El["p"]) => e.push({ layer, mat, s, p });

  /* Foundation & plinth --------------------------------------------------- */
  add("foundation", "stone", [32, PLINTH, 9], [1, 0, -1.5]); // rear plinth
  add("foundation", "stone", [11, PLINTH, 13], [-10.5, 0, 9.5]); // west plinth
  add("foundation", "stone", [8, PLINTH, 13], [13, 0, 9.5]); // east deck plinth
  add("foundation", "stone", [14, PLINTH, 2], [2, 0, 15]); // pool coping south
  add("foundation", "stone", [14, PLINTH, 2], [2, 0, 4]); // terrace edge north of pool
  add("foundation", "concreteDark", [14, 0.12, 9], [2, PLINTH - 0.42, 9.5]); // pool basin floor
  add("foundation", "water", [14, 0.02, 9], [2, PLINTH - 0.14, 9.5]);
  for (const x of [-9, -5, -1, 3, 7]) for (const z of [-5, 4]) add("foundation", "concreteDark", [1.6, 0.25, 1.6], [x, PLINTH, z]); // pad footings (exposed caps)
  add("foundation", "timber", [7, 0.08, 9], [13, PLINTH, 8]); // timber deck

  /* Structure: columns + core ---------------------------------------------- */
  for (const x of [-9, -5, -1, 3, 7]) for (const z of [-5, 4]) add("structure", "concrete", [0.36, 3.6, 0.36], [x, G, z]);
  for (const x of [-5, -1, 3, 7]) for (const z of [-4.6, 4.6]) add("structure", "concrete", [0.32, 3.5, 0.32], [x, F1, z]);
  add("structure", "concreteDark", [3.4, ROOF + SLAB - G + 1.2, 4.4], [-10.7, G, -3]); // stair / lift core, rising above roof
  add("structure", "steel", [0.3, 0.5, 16], [7, L1 - 0.5, 0]); // transfer beam under cantilever

  /* Slabs --------------------------------------------------------------- */
  add("slabs", "concrete", [17.6, SLAB, 11.6], [-1.2, L1, 0]); // first floor slab
  add("slabs", "concrete", [20.4, SLAB, 11.8], [3.2, ROOF, 0]); // roof slab, 4m cantilever + overhangs
  add("slabs", "concreteDark", [20.6, 0.08, 12], [3.2, ROOF + SLAB, 0]); // roof membrane
  add("slabs", "concrete", [6, SLAB, 11.6], [10.2, L1, 0]); // cantilever floor

  /* Envelope: glass, mullions, fins, stone feature wall --------------------- */
  const gfH = 3.6 - 0.02;
  add("envelope", "glass", [15.6, gfH, 0.06], [-1, G, 3.6]); // GF south glazing (set back)
  add("envelope", "glass", [0.06, gfH, 8.6], [6.6, G, -0.5]); // GF east glazing
  add("envelope", "glass", [15.6, gfH, 0.06], [-1, G, -4.6]);
  const mul = quality === "high" ? 1.3 : 2.6;
  for (let x = -8.8; x <= 6.8; x += mul) add("envelope", "steel", [0.06, gfH, 0.1], [x, G, 3.62]);
  add("envelope", "glass", [19.6, 3.4, 0.06], [3.2, F1, 5.0]); // upper glazing south
  add("envelope", "glass", [0.06, 3.4, 10], [12.9, F1, 0]);
  add("envelope", "glass", [19.6, 3.4, 0.06], [3.2, F1, -5.0]);
  const finStep = quality === "high" ? 0.55 : 1.1;
  for (let x = -6.6; x <= 13; x += finStep) add("envelope", "concrete", [0.14, 3.5, 0.62], [x, F1, 5.6]); // vertical fins
  for (let z = -5.2; z <= 5.4; z += finStep) add("envelope", "concrete", [0.62, 3.5, 0.14], [13.4, F1, z]);
  add("envelope", "stone", [16, 3.4, 0.7], [-13, PLINTH, 6]); // stone feature wall running into landscape
  add("envelope", "stone", [0.7, 3.4, 9], [-8.9, G, -0.5]); // west stone flank
  add("envelope", "steel", [20.2, 0.12, 0.3], [3.2, ROOF - 0.12, 5.9]); // fascia line

  /* Interiors & services (warm glow read through glass) ----------------- */
  add("interiors", "interior", [14.6, 0.02, 7.6], [-1, G + 0.01, -0.5]); // GF floor finish light pool
  add("interiors", "interior", [14.6, 0.04, 7.6], [-1, L1 - 0.06, -0.5]); // GF ceiling cove
  add("interiors", "plaster", [3.8, 0.42, 1.2], [-3, G, 0.5]); // sofa block
  add("interiors", "stone", [3.2, 0.95, 1.1], [3, G, -2.2]); // kitchen island
  add("interiors", "timber", [0.2, 3.2, 6], [-8.2, G, -0.5]); // timber wall lining
  add("interiors", "interior", [18.6, 0.04, 9.6], [3.2, ROOF - 0.06, 0]); // upper ceiling cove
  add("interiors", "plaster", [2.4, 0.5, 2], [6, F1, -1.5]); // bed block
  add("interiors", "steel", [16, 0.35, 0.5], [0, L1 - 0.5, -3.6]); // services duct run

  /* Roof & pergola --------------------------------------------------------- */
  add("roof", "concrete", [20.6, 0.5, 0.18], [3.2, ROOF + SLAB, 5.95]);
  add("roof", "concrete", [20.6, 0.5, 0.18], [3.2, ROOF + SLAB, -5.95]);
  const pStep = quality === "high" ? 0.6 : 1.2;
  for (let x = -4; x <= 6; x += pStep) add("roof", "timber", [0.12, 0.28, 7], [x, ROOF + SLAB + 2.4, -1]);
  for (const x of [-4.2, 6.2]) for (const z of [-4.2, 2.2]) add("roof", "steel", [0.14, 2.4, 0.14], [x, ROOF + SLAB, z]);
  add("roof", "concreteDark", [3, 1.1, 2.2], [10, ROOF + SLAB, -2.5]); // plant enclosure

  return e;
}

/* ---------------------------------------------------------------------------
 * Geometry assembly: merge per (layer, material); build blueprint edges.
 * ------------------------------------------------------------------------- */

export interface BuiltLayer {
  def: LayerDef;
  meshes: { key: MaterialKey; geometry: THREE.BufferGeometry }[];
  lines: THREE.BufferGeometry;
}

export function buildArchitecture(quality: "high" | "medium") {
  const els = describe(quality);
  const topY = ROOF + SLAB + 3;
  const out: BuiltLayer[] = [];

  for (const def of LAYERS) {
    const mine = els.filter((x) => x.layer === def.id);
    const byMat = new Map<MaterialKey, THREE.BufferGeometry[]>();
    const linePos: number[] = [];
    const lineT: number[] = [];
    const lineOrder: number[] = [];

    mine.forEach((el, i) => {
      const g = new THREE.BoxGeometry(...el.s);
      g.translate(el.p[0], el.p[1] + el.s[1] / 2, el.p[2]);
      if (!byMat.has(el.mat)) byMat.set(el.mat, []);
      byMat.get(el.mat)!.push(g);

      if (el.mat === "interior" || el.mat === "water") return; // light/water surfaces have no "drawn" edges
      const edges = new THREE.EdgesGeometry(g);
      const pos = edges.attributes.position.array as Float32Array;
      // order: bottom-up with a little scatter so the drawing feels hand-led
      const base = Math.min(0.92, el.p[1] / topY) * 0.85 + (i / mine.length) * 0.08;
      for (let k = 0; k < pos.length; k += 6) {
        linePos.push(pos[k], pos[k + 1], pos[k + 2], pos[k + 3], pos[k + 4], pos[k + 5]);
        lineT.push(0, 1);
        const o = Math.min(1, base + Math.random() * 0.05);
        lineOrder.push(o, o);
      }
      edges.dispose();
    });

    const meshes = [...byMat.entries()].map(([key, geos]) => {
      const merged = mergeGeometries(geos, false)!;
      geos.forEach((g) => g.dispose());
      return { key, geometry: merged };
    });

    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.Float32BufferAttribute(linePos, 3));
    lines.setAttribute("aT", new THREE.Float32BufferAttribute(lineT, 1));
    lines.setAttribute("aOrder", new THREE.Float32BufferAttribute(lineOrder, 1));
    out.push({ def, meshes, lines });
  }
  return { layers: out, topY };
}

/* ---------------------------------------------------------------------------
 * Render one construction layer.
 * ------------------------------------------------------------------------- */

interface Props {
  layer: BuiltLayer;
  materials: Record<MaterialKey, THREE.Material>;
  lineMaterial: THREE.Material;
  shadows: boolean;
}

export const BuildingStructure = forwardRef<THREE.Group, Props>(function BuildingStructure({ layer, materials, lineMaterial, shadows }, ref) {
  const lineObj = useMemo(() => {
    const l = new THREE.LineSegments(layer.lines, lineMaterial);
    l.frustumCulled = false;
    l.renderOrder = 2;
    return l;
  }, [layer.lines, lineMaterial]);

  return (
    <group ref={ref} name={layer.def.id}>
      {layer.meshes.map(({ key, geometry }) => (
        <mesh
          key={key}
          geometry={geometry}
          material={materials[key]}
          castShadow={shadows && key !== "interior" && key !== "water" && key !== "glass"}
          receiveShadow={shadows}
        />
      ))}
      <primitive object={lineObj} />
    </group>
  );
});
