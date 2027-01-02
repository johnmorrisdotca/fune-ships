import type { Detail } from "../ships.ts";
import { box, round, sides, sweep } from "./boat-kit.ts";
import { type Piece, strut, type Vec3 } from "./pieces.ts";
import { lantern, riverHull, teaSet } from "./river.ts";

const deck = 1.2, eave = deck + 2.32, half = 5.65;
export const teaBoatHull = () => riverHull("tea-boat", 8, 2.24, deck);

function roof(parts: Piece[], fine: boolean) {
  const ringAt = (x: number, z: number): Vec3 => {
    const v = Math.abs(z) / 2.1;
    const lift = 0.42 * (x / 6.2) ** 6;
    return [x, eave + 0.71 * Math.max(0, 1 - v) ** 1.6 + lift * v, z];
  };
  const strip = (x: number, a: number, b: number, low: number, high: number): Vec3[] => {
    const point = (z: number, y: number): Vec3 => {
      const p = ringAt(x, z);
      return [x, p[1] + y, z];
    };
    return [point(a, low), point(b, low), point(b, high), point(a, high)];
  };
  const steps = fine ? 12 : 4;
  const stations = Array.from({ length: 2 * steps + 1 }, (_, i) => (i - steps) * 6.2 / steps);
  const across = fine ? 8 : 2;
  for (let i = -across; i < across; i++) {
    const a = i * 2.1 / across, b = (i + 1) * 2.1 / across;
    parts.push(sweep("tile-roof", stations.map((x) => strip(x, a, b, -0.092, 0))));
    if (fine) for (const x of stations) {
      parts.push(sweep("tile-edge", [x - 0.027, x + 0.027].map((u) => strip(u, a + 0.002, b - 0.002, -0.01, 0.047))));
    }
  }
  for (const side of sides) {
    const z = side * 2.1;
    parts.push(sweep("walnut", stations.map((x) => strip(x * 1.004, z - 0.065, z + 0.065, -0.13, 0.042))));
    parts.push(sweep("gold-foil", stations.map((x) => strip(x * 1.008, z - 0.049, z + 0.049, 0.025, 0.063))));
    for (const end of sides) {
      const x = side * 6.2;
      const [a, y, b] = ringAt(x, z * end);
      parts.push(strut("gold-foil", [a - side * 0.08, y, b], [a + side * 0.19, y + 0.21, b], 0.07, 0.075));
    }
    parts.push(round("gold-foil", [side * 6.13, eave + 0.98, 0], 0.077, 0.24, 8));
  }
  parts.push(box("walnut", [0, eave + 0.735, 0], [12.5, 0.15, 0.2]));
  parts.push(box("gold-foil", [0, eave + 0.83, 0], [12.6, 0.06, 0.13]));
}

function pavilion(parts: Piece[], fine: boolean) {
  for (const side of sides) {
    const z = side * 1.55;
    parts.push(box("walnut", [0, eave - 0.12, z], [2 * half + 0.04, 0.17, 0.16]));
    for (let i = -4; i <= 4; i++) {
      const x = i * half / 4, mid = x + half / 8;
      parts.push(box("walnut", [x, deck + 1.14, z], [0.13, 2.3, 0.14]));
      const lift = 0.42 * (x / 6.2) ** 6;
      parts.push(strut("walnut", [x, eave - 0.09, z], [x, eave + 0.055 + lift * Math.abs(z) / 2.1, z], 0.074, 0.075));
      if (i === 4) continue;
      if (i === -1 || i === 0) {
        parts.push(box("boat-cloth", [mid, eave - 0.38, z], [1.36, 0.47, 0.042]));
        continue;
      }
      parts.push(
        box("teak", [mid, deck + 0.33, z], [1.37, 0.67, 0.09]),
        box("gold-foil", [mid, deck + 0.67, z], [1.38, 0.068, 0.14]),
        box("ivory", [mid, deck + 1.4, z - side * 0.046], [1.31, 1.4, 0.036]),
      );
      if (fine) {
        for (let j = -2; j <= 2; j++) {
          parts.push(box("walnut", [mid + j * 0.226, deck + 1.4, z], [0.035, 1.4, 0.052]));
          parts.push(box("walnut", [mid, deck + 1.4 + j * 0.226, z], [1.32, 0.036, 0.045]));
        }
      }
    }
    for (const x of [-4.9, -2.1, 2.1, 4.9]) {
      parts.push(box("teak", [x, eave - 0.1, side * 1.73], [0.076, 0.062, 0.55]));
      lantern(parts, x, eave - 0.12, side * 1.91, fine);
    }
    const end = side * half;
    parts.push(box("walnut", [end, eave - 0.13, 0], [0.11, 0.16, 3.1]));
    for (const edge of sides) {
      parts.push(box("teak", [end, deck + 1.08, edge * 1.22], [0.075, 2.16, 0.58]));
      parts.push(box("walnut", [end, deck + 1.09, edge * 0.92], [0.12, 2.19, 0.09]));
      parts.push(strut("walnut", [end, eave - 0.17, edge * 1.52], [end, eave + 0.6, 0], 0.115, 0.09));
    }
  }
}

export function teaBoat(detail: Detail = "near"): Piece[] {
  const fine = detail === "near";
  const parts: Piece[] = [...teaBoatHull().pieces];
  pavilion(parts, fine);
  roof(parts, fine);
  for (const x of [-3.4, 0, 3.4]) teaSet(parts, x, deck, true, fine);
  if (fine) for (const side of sides) {
    for (const x of [-6.22, 6.22]) {
      parts.push(round("walnut", [x, deck + 0.24, side * 1.11], 0.082, 0.37, 8));
      parts.push(round("gold-foil", [x, deck + 0.44, side * 1.11], 0.101, 0.052, 8));
    }
  }
  return parts;
}
