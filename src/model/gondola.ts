import { GONDOLA } from "../data/boats.ts";
import { JUDGED_WATER } from "../data/water.ts";
import type { Detail } from "../ships.ts";
import { box, moving, round, sides, sweep } from "./boat-kit.ts";
import { loft, type Station } from "./hull.ts";
import { type Piece, strut, type Vec3 } from "./pieces.ts";

const half = GONDOLA.sizes["Hull length"].value / 2;
const extra = GONDOLA.more["Extra width to port (m)"].value;

export function gondolaHull() {
  const stations: Station[] = [];
  for (let i = -24; i <= 24; i++) {
    const t = i / 24, end = t ** 4;
    const taper = (1 - t * t) ** 0.59;
    const bottom = end * (t < 0 ? 0.74 : 1.02);
    stations.push({
      x: half * t, bottom, rim: bottom + 0.83 - 0.54 * end,
      centre: -0.055 * t - 0.05 * (1 - t * t), heel: 0.06 * (1 - t * t),
      port: 0.05 + (0.65 + extra / 2) * taper,
      starboard: 0.05 + (0.65 - extra / 2) * taper,
    });
  }
  return loft(stations, [
    [0.34, 0, "walnut", "walnut"],
    [0.58, 0.085, "walnut", "teak"],
    [0.76, 0.21, "walnut", "walnut"],
    [0.89, 0.39, "walnut", "teak"],
    [0.96, 0.59, "lacquer", "walnut"],
    [0.99, 0.78, "lacquer", "teak"],
    [1, 1, "lacquer", "walnut"],
  ], JUDGED_WATER.gondola, 0.032, "lacquer");
}

function iron(pieces: Piece[], fine: boolean) {
  const z = -0.055;
  const upright = (x: number, y: number, width: number): Vec3[] => [
    [x - width, y, z - 0.023], [x + width, y, z - 0.023],
    [x + width, y, z + 0.023], [x - width, y, z + 0.023],
  ];
  pieces.push(sweep("frame-steel", [
    upright(half - 0.08, 1.09, 0.041), upright(half + 0.04, 1.32, 0.056),
    upright(half + 0.075, 1.81, 0.052), upright(half + 0.025, 1.94, 0.11),
    upright(half + 0.07, 2.01, 0.17), upright(half + 0.11, 2.05, 0.12),
  ]));
  for (let i = 0; i < 6; i++) {
    const y = 1.39 + i * 0.078;
    pieces.push(strut("frame-steel", [half + 0.06, y, z], [half + 0.315, y + 0.019, z], 0.038, 0.044));
  }
  pieces.push(strut("frame-steel", [half + 0.064, 1.51, z], [half - 0.13, 1.54, z], 0.038, 0.045));
  if (fine) pieces.push(strut("frame-steel", [half + 0.135, 1.915, z], [half + 0.32, 1.94, z], 0.042, 0.035));
  pieces.push(strut("lacquer", [-half + 0.07, 0.91, 0.055], [-half - 0.12, 1.36, 0.055], 0.078, 0.07));
}

function rowing(pieces: Piece[], fine: boolean) {
  // The oar swings 25° either way about y before the blade approaches the aft deck.
  const pivot: Vec3 = [-3.16, 1.39, 0.49];
  const fork = (x: number, y: number, z: number, width: number, depth: number): Vec3[] => [
    [x - width, y, z - depth], [x + width, y, z - depth],
    [x + width, y, z + depth], [x - width, y, z + depth],
  ];
  pieces.push(sweep("teak", [
    fork(-3.12, 0.79, 0.49, 0.066, 0.06), fork(-3.12, 1.08, 0.49, 0.056, 0.06),
    fork(-3.16, 1.21, 0.49, 0.073, 0.19), fork(-3.16, 1.25, 0.49, 0.073, 0.2),
  ]));
  for (const side of sides) {
    pieces.push(sweep("teak", [
      fork(-3.16, 1.24, 0.49 + side * 0.165, 0.06, 0.037),
      fork(-3.16, 1.37, 0.49 + side * 0.19, 0.059, 0.043),
      fork(-3.16, 1.47, 0.49 + side * 0.205, 0.054, 0.037),
      fork(-3.16, 1.52, 0.49 + side * 0.19, 0.04, 0.027),
    ]));
  }
  const point = (t: number): Vec3 => [pivot[0] - t, pivot[1] - t * 0.45, pivot[2] + t * 0.47];
  const shaft = strut("teak", point(-1.02), point(1.62), 0.053, 0.052);
  const collar = strut("gold-foil", point(-0.048), point(0.049), 0.057, 0.056);
  const oar = [
    shaft,
    strut("walnut", point(-1.23), point(-1.02), 0.04, 0.04),
    strut("teak", point(1.62), point(2.49), 0.19, 0.035),
  ];
  if (fine) oar.push(collar);
  // The downhill edge of the crown meets the collar or bare shaft as the oar turns.
  const { frame, thickness } = fine ? collar : shaft;
  const slope = Math.abs(frame.u[1]) / Math.hypot(frame.u[0], frame.u[2]);
  // Keep the leading edge clear after the two meshes are rounded to the GLB grid.
  const crown = fine ? 0.00405 : 0.00516;
  const top = pivot[1] - thickness / (2 * Math.abs(frame.w[1])) - crown * slope;
  pieces.push({
    kind: "lathe", material: "teak", at: [pivot[0], pivot[2]], segs: 40,
    profile: [[0, 1.242], [0.041, 1.242], [0.041, 1.322], [crown, top], [0, top]],
  });
  pieces.push(...moving("oar", pivot, oar));
}

export function gondola(detail: Detail = "near"): Piece[] {
  const fine = detail === "near";
  const { pieces, outer, inner } = gondolaHull();
  const parts: Piece[] = [...pieces];
  const last = outer[0].length - 1;
  for (const j of [0, last]) {
    const side = j === 0 ? -1 : 1;
    const rail = (y: number, z: number, h: number, w: number, material: "lacquer" | "gold-foil") =>
      sweep(material, outer.map((ring, i) => {
        const [x, a, b] = ring[j];
        const middle = b + z * side;
        const along = x + (i === 0 ? -0.012 : i === outer.length - 1 ? 0.012 : 0);
        return [[along, a + y - h, middle - w], [along, a + y - h, middle + w], [along, a + y + h, middle + w], [along, a + y + h, middle - w]];
      }));
    parts.push(rail(0.006, -0.009, 0.034, 0.034, "lacquer"), rail(-0.069, 0.005, 0.009, 0.009, "gold-foil"));
  }
  for (const end of sides) {
    const deck = end < 0 ? outer.slice(0, 14) : outer.slice(34);
    parts.push(sweep("lacquer", deck.map((ring) => {
      const [at, y, port] = ring[0], [, high, starboard] = ring[last];
      const x = Math.max(-half + 0.01, Math.min(half - 0.01, at));
      return [[x, y - 0.06, port + 0.02], [x, high - 0.06, starboard - 0.02], [x, high + 0.012, starboard - 0.02], [x, y + 0.012, port + 0.02]];
    })));
    const [x, y] = deck[end < 0 ? 8 : 5][0];
    parts.push(round("gold-foil", [x, y + 0.057, -0.05], 0.033, 0.09, 8));
  }
  for (let i = 15; i <= 33; i += fine ? 2 : 9) {
    const ring = inner[i];
    for (let j = 0; j < last; j++) {
      // The floor covers the bottom of each rib.
      if (j >= 4 && j <= 7) continue;
      const a = [...ring[j]] as Vec3, b = [...ring[j + 1]] as Vec3;
      if (j === 0) a[1] += 0.012;
      if (j === last - 1) b[1] += 0.012;
      parts.push(strut("walnut", a, b, 0.046, 0.045));
    }
  }

  const floor = 0.27;
  for (let i = -3; i <= 3; i++) {
    parts.push(box(i % 2 ? "walnut" : "teak", [0, floor - 0.0235, -0.105 + i * 0.112], [4.45, 0.047, 0.111]));
  }
  for (const x of [-1.95, -1.15, -0.35, 0.45, 1.25, 2.05]) {
    const section = (at: number): Vec3[] => {
      const i = inner.findIndex(ring => ring[0][0] > at);
      const a = inner[i - 1], b = inner[i];
      const edge = (j: number) => {
        // Follow the diagonal of the inner planking at the height of the bevel.
        const cut = (p: Vec3, q: Vec3) => {
          const f = (0.19 - p[1]) / (q[1] - p[1]);
          return [p[0] + f * (q[0] - p[0]), p[2] + f * (q[2] - p[2])];
        };
        const middle = cut(a[j], b[j + 1]);
        const end = at < middle[0] ? cut(a[j], a[j + 1]) : cut(b[j], b[j + 1]);
        const z = middle[1] + (at - middle[0]) * (end[1] - middle[1]) / (end[0] - middle[0]);
        return z - Math.sign(z) * 0.0004;
      };
      const port = edge(4), starboard = edge(8);
      return [
        [at, 0.19, port], [at, 0.085, -0.26], [at, 0.085, 0.1],
        [at, 0.19, starboard], [at, floor - 0.047, starboard], [at, floor - 0.047, port],
      ];
    };
    parts.push(sweep("walnut", [section(x - 0.0275), section(x + 0.0275)]));
  }
  for (const z of [-0.37, 0.21]) {
    parts.push(box("lacquer", [-1.26, 0.375, z], [0.36, 0.21, 0.07]));
  }
  parts.push(
    box("lacquer", [-1.26, 0.517, -0.08], [0.52, 0.06, 0.98]),
    box("boat-cloth", [-1.25, 0.583, -0.08], [0.48, 0.088, 0.94]),
    strut("lacquer", [-1.5, 0.53, -0.08], [-1.6, 1.09, -0.08], 0.97, 0.08),
    strut("boat-cloth", [-1.455, 0.645, -0.08], [-1.53, 1.025, -0.08], 0.88, 0.072),
    box("gold-foil", [-1.6, 1.095, -0.08], [0.094, 0.032, 0.98]),
  );
  for (const z of [-0.54, 0.38]) {
    parts.push(box("lacquer", [-1.26, 0.705, z], [0.43, 0.045, 0.065]));
    parts.push(box("lacquer", [-1.09, 0.626, z], [0.046, 0.15, 0.046]));
  }
  for (const z of [-0.26, 0.13]) {
    parts.push(box("boat-cloth", [0.4, 0.545, z], [0.355, 0.062, 0.35]));
    for (const x of [0.265, 0.535]) for (const dz of [-0.125, 0.125]) {
      parts.push(box("lacquer", [x, 0.393, z + dz], [0.037, 0.246, 0.037]));
    }
  }
  if (fine) {
    for (const z of [-0.46, -0.27, -0.08, 0.11, 0.3]) {
      parts.push(round("gold-foil", [-1.445, 0.588, z], 0.017, 0.092, 8));
    }
  }
  iron(parts, fine);
  rowing(parts, fine);
  return parts;
}
