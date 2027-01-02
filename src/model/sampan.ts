import type { Detail } from "../ships.ts";
import { box, moving, sides, sweep } from "./boat-kit.ts";
import { type Piece, strut, type Vec3 } from "./pieces.ts";
import { lantern, riverHull, teaSet } from "./river.ts";

const deck = 0.94, eave = deck + 0.78, radius = 1.13;
export const sampanHull = () => riverHull("sampan", 5, 1.3, deck);

function roof(parts: Piece[], fine: boolean) {
  const count = fine ? 32 : 14;
  const arch = (x: number, r: number, i: number): Vec3 => {
    const a = Math.PI * (i / count - 0.5);
    return [x, eave + r * Math.cos(a), r * Math.sin(a)];
  };
  const strip = (x: number, a: number, b: number, r: number, h: number): Vec3[] => [
    arch(x, r, a), arch(x, r, b), arch(x, r + h, b), arch(x, r + h, a),
  ];
  for (let i = 0; i < count; i++) {
    parts.push(sweep(i % 2 ? "cane" : "reed", [-2.6, 2.6].map((x) => strip(x, i, i + 1, radius, 0.028))));
  }
  const rib = (x: number, width: number, r: number, depth: number, i: number): Vec3[] => [
    arch(x - width, r, i), arch(x - width, r + depth, i),
    arch(x + width, r + depth, i), arch(x + width, r, i),
  ];
  for (let i = 0; i <= 8; i++) {
    const x = (i - 4) * 0.65, width = i % 2 ? 0.018 : 0.035;
    parts.push(sweep(i % 2 ? "reed" : "walnut", Array.from({ length: count + 1 }, (_, j) => rib(x, width, radius - 0.024, 0.078, j * 1.016 - count * 0.008))));
  }
  if (fine) {
    // Alternate the crossing heights so the two directions of the weave show.
    for (let i = 0; i < count; i++) {
      const rings: Vec3[][] = [];
      for (let j = 0; j <= 48; j++) {
        const lift = (i + j) % 2 ? 0.033 : 0.024;
        rings.push(strip((j - 24) * 0.108, i + 0.08, i + 0.92, radius + lift, 0.005));
      }
      parts.push(sweep("reed", rings));
    }
    for (let j = 1; j < 48; j++) {
      // Leave room for the heavier ribs at the centre and either side.
      if (j % 12 === 0) continue;
      const x = (j - 24) * 0.108;
      const rings = Array.from({ length: count + 1 }, (_, i) => {
        const lift = (i + j) % 2 ? 0.03 : 0.021;
        return rib(x, 0.022, radius + lift, 0.007, i * 1.008 - count * 0.004);
      });
      parts.push(sweep("cane", rings));
    }
  }
  for (const side of sides) {
    const z = side * radius;
    parts.push(box("teak", [0, eave, z], [5.32, 0.09, 0.09]));
    for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) {
      parts.push(box("walnut", [x, deck + 0.37, z], [0.09, 0.76, 0.09]));
    }
    for (const end of sides) {
      parts.push(box("boat-cloth", [end * 2.26, eave - 0.11, z], [0.61, 0.23, 0.04]));
    }
    const x = side * 2.6;
    parts.push(box("teak", [x + side * 0.1, eave + 0.92, side * 0.62], [0.32, 0.054, 0.052]));
    lantern(parts, x + side * 0.2, eave + 0.92, side * 0.62, fine);
  }
}

function scull(parts: Piece[]) {
  // Keep the scull within 25° either way about y to clear the stern rail.
  const pivot: Vec3 = [-4.54, 1.62, -0.31];
  parts.push(
    box("walnut", [-4.54, 1.33, -0.31], [0.14, 0.53, 0.14]),
    box("gold-foil", [-4.54, 1.59, -0.31], [0.2, 0.068, 0.23]),
  );
  const point = (t: number): Vec3 => [pivot[0] + t, pivot[1] + t * 0.56, pivot[2] + t * 0.27];
  const grip = point(1.12);
  parts.push(...moving("scull", pivot, [
    strut("teak", point(-1.86), grip, 0.055, 0.058),
    strut("walnut", [grip[0], grip[1], grip[2] - 0.19], [grip[0], grip[1], grip[2] + 0.19], 0.04, 0.04),
    strut("teak", point(-2.71), point(-1.82), 0.21, 0.05),
  ]));
}

export function sampan(detail: Detail = "near"): Piece[] {
  const fine = detail === "near";
  const { pieces, stations } = sampanHull();
  const parts: Piece[] = [...pieces];
  roof(parts, fine);
  teaSet(parts, 0, deck, false, fine);
  scull(parts);
  for (const z of [-0.35, 0.35]) {
    parts.push(box("boat-cloth", [3.05, deck + 0.16, z], [0.52, 0.32, 0.54]));
    parts.push(box("reed", [3.05, deck + 0.16, z], [0.54, 0.34, 0.052]));
  }
  for (const side of sides) {
    parts.push(sweep("walnut", stations.map(({ x, rim, port }) => {
      const z = side * (port - 0.018);
      x *= 1.002;
      return [[x, rim - 0.035, z - 0.043], [x, rim - 0.035, z + 0.043], [x, rim + 0.058, z + 0.043], [x, rim + 0.058, z - 0.043]];
    })));
  }
  return parts;
}
