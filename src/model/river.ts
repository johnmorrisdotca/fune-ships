import { JUDGED_WATER } from "../data/water.ts";
import { box, round, sides } from "./boat-kit.ts";
import { loft, type Station } from "./hull.ts";
import { type Piece, strut } from "./pieces.ts";

// These are drawing dimensions for the river scenes.
export function riverHull(id: "sampan" | "tea-boat", half: number, beam: number, deck: number) {
  const paint = id === "sampan" ? "sampan-paint" : "walnut";
  const stations: Station[] = [];
  for (let i = -12; i <= 12; i++) {
    const t = i / 12, end = Math.abs(t) ** 5;
    const width = beam * (1 - (t < 0 ? 0.37 : 0.76) * Math.abs(t) ** 3);
    stations.push({
      x: half * t, bottom: end * (t < 0 ? 0.75 : 0.98),
      rim: deck + end * (t < 0 ? 0.24 : 0.44), port: width, starboard: width,
    });
  }
  return loft(stations, [
    [0.71, 0, "lacquer", "walnut"],
    [0.77, 0.2, "lacquer", "walnut"],
    [0.84, 0.45, paint, "teak"],
    [0.93, 0.75, paint, "teak"],
    [0.96, 0.85, "walnut", "teak"],
    [1, 1, "teak", "teak"],
  ], JUDGED_WATER[id], 0.04, "teak", "teak");
}

export function lantern(parts: Piece[], x: number, top: number, z: number, fine: boolean) {
  const y = top - 0.32, segs = fine ? 14 : 6;
  parts.push(
    round("walnut", [x, top - 0.055, z], 0.013, 0.14, 6),
    round("gold-foil", [x, y + 0.2, z], 0.097, 0.045, segs),
    round("gold-foil", [x, y - 0.2, z], 0.087, 0.04, segs),
    { kind: "lathe", material: "paper-light", at: [x, z], segs, profile: [
      [0, y - 0.19], [0.08, y - 0.19], [0.15, y - 0.14], [0.17, y],
      [0.15, y + 0.14], [0.08, y + 0.19], [0, y + 0.19],
    ] },
  );
  if (fine) parts.push(round("boat-cloth", [x, y - 0.26, z], 0.016, 0.09, 6));
}

export function teaSet(parts: Piece[], x: number, deck: number, guests: boolean, fine: boolean) {
  const top = deck + (guests ? 0.72 : 0.54);
  const seat = deck + (guests ? 0.44 : 0.31);
  const segs = fine ? 14 : 6;
  parts.push(box("teak", [x, top - 0.03, 0], [0.92, 0.06, 0.78]));
  for (const side of sides) {
    const a = x + side * (guests ? 0.88 : 0.78);
    parts.push(
      box("walnut", [x + side * 0.33, (deck + top - 0.05) / 2, 0], [0.08, top - deck - 0.045, 0.64]),
      box("teak", [a, seat, 0], [0.42, 0.055, 0.42]),
    );
    for (const z of sides) parts.push(box("walnut", [a, (deck + seat) / 2, z * 0.15], [0.33, seat - deck, 0.055]));
    const cup = x + side * 0.31;
    parts.push({ kind: "lathe", material: "ivory", at: [cup, 0.08], segs, profile: [
      [0, top], [0.042, top], [0.057, top + 0.085], [0.05, top + 0.085],
      [0.036, top + 0.014], [0, top + 0.014],
    ] });
  }
  const y = top + 0.12;
  parts.push(
    { kind: "lathe", material: "walnut", at: [x, 0], segs, profile: [
      [0, top], [0.078, top], [0.126, y - 0.06], [0.14, y], [0.115, y + 0.064], [0.084, y + 0.085], [0, y + 0.085],
    ] },
    round("gold-foil", [x, y + 0.094, 0], 0.095, 0.027, segs),
    round("walnut", [x, y + 0.117, 0], 0.022, 0.03, 8),
    strut("gold-foil", [x, y - 0.022, 0.1], [x, y + 0.05, 0.195], 0.052, 0.054),
    strut("gold-foil", [x, y + 0.044, 0.187], [x, y + 0.13, 0.226], 0.038, 0.04),
  );
  for (const side of sides) parts.push(strut("walnut", [x + side * 0.11, y + 0.02, 0], [x + side * 0.092, y + 0.21, 0], 0.024, 0.024));
  parts.push(box("walnut", [x, y + 0.21, 0], [0.202, 0.021, 0.022]));
}
