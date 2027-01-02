import { JUDGED_WATER } from "../data/water.ts";
import { join, sides, type Triangle } from "./boat-kit.ts";
import { loft, type Station } from "./hull.ts";
import type { Vec3 } from "./pieces.ts";

// The stern carries its beam well aft. The narrow, deeper sections in
// the middle form the fin of the keel and its rounded foot.
export const deck = 2.91;
const cut = 0.79, well = 2.42;
const sections = [
  [-5.9, 1.24, 1.82], [-5.59, 1.34, 1.73], [-5.2, 1.44, 1.62],
  [-4.82, 1.53, 1.52], [-4.28, 1.61, 1.43], [-3.78, 1.68, 1.37],
  [-3.28, 1.74, 1.33], [-2.78, 1.79, 1.27], [-2.18, 1.83, 1.23],
  [-1.76, 1.85, 1.20], [-1.16, 1.87, 1.17], [-0.93, 1.88, 1.14],
  [-0.79, 1.89, 0.76], [-0.64, 1.89, 0.15], [-0.51, 1.90, 0.035],
  [-0.33, 1.90, 0], [0, 1.90, 0], [0.29, 1.89, 0.025],
  [0.45, 1.88, 0.19], [0.65, 1.87, 1.09], [0.81, 1.86, 1.18],
  [1.33, 1.81, 1.23], [1.85, 1.72, 1.26], [2.43, 1.59, 1.30],
  [3.09, 1.39, 1.36], [3.77, 1.12, 1.46], [4.38, 0.82, 1.57],
  [4.95, 0.53, 1.66], [5.4, 0.29, 1.76], [5.74, 0.11, 1.84],
  [5.9, 0.025, 1.92],
];

export function yachtHull() {
  const stations: Station[] = sections.map(([x, width, keel]) => ({
    x, port: width, starboard: width, keel, paintedEnd: true,
    bottom: Math.max(keel, 1.16 + 0.02 * Math.min(1, x * x)),
    rim: deck + Math.max(x - 1, 0) * 0.035,
  }));
  const hull = loft(stations, [
    [0.044, 0, "yacht-bottom", "yacht-bottom"],
    [0.059, 0.014, "yacht-bottom", "yacht-bottom"],
    [0.07, 0.08, "yacht-bottom", "yacht-bottom"],
    [0.14, 0.14, "yacht-bottom", "yacht-bottom"],
    [0.56, 0.21, "yacht-bottom", "yacht-bottom"],
    [0.82, 0.35, "yacht-bottom", "yacht-bottom"],
    [0.94, 0.54, "yacht-hull", "yacht-hull"],
    [0.98, 0.69, "yacht-hull", "yacht-hull"],
    [0.986, 0.75, "hull-navy", "hull-navy"],
    [0.995, 0.79, "yacht-hull", "yacht-hull"],
    [1, 1, "yacht-hull", "yacht-hull"],
  ], JUDGED_WATER["sailing-yacht"], 0.08, "teak", "yacht-deck");

  // Replace the centre strip of the deck by a well, with a single edge
  // shared by the seats, the deck and the sides of the cockpit.
  const top = hull.pieces.find((p) => p.material === "yacht-deck");
  if (!top) throw new Error("Missing yacht deck.");
  const faces: Triangle[] = [];
  const at = (x: number, side: number, y: number): Vec3 => [x, y, side * cut];
  for (let i = 1; i < stations.length; i++) {
    const a = hull.outer[i - 1], b = hull.outer[i], last = a.length - 1;
    const x = stations[i - 1].x, next = stations[i].x;
    if (next === -5.2) {
      const l = at(next, -1, deck), r = at(next, 1, deck);
      faces.push([a[0], l, b[0]]);
      faces.push([a[0], r, l], [a[0], a[last], r], [a[last], b[last], r]);
      continue;
    }
    if (x === -1.76) {
      const l = at(x, -1, deck), r = at(x, 1, deck);
      faces.push([a[0], l, b[0]], [l, r, b[0]], [r, b[last], b[0]], [r, a[last], b[last]]);
      continue;
    }
    if (x < -5.2 || x >= -1.76) {
      join(faces, a[0], a[last], b[last], b[0]);
      continue;
    }
    const left = at(x, -1, deck), right = at(x, 1, deck);
    const toLeft = at(next, -1, deck), toRight = at(next, 1, deck);
    join(faces, a[0], left, toLeft, b[0]);
    join(faces, right, a[last], b[last], toRight);
    for (const s of sides) {
      const line = [at(x, s, deck), at(next, s, deck), at(next, s, well), at(x, s, well)] as const;
      if (s === 1) join(faces, ...line);
      else join(faces, line[3], line[2], line[1], line[0]);
    }
    join(faces, at(x, -1, well), at(x, 1, well), at(next, 1, well), at(next, -1, well));
  }
  for (const x of [-5.2, -1.76]) {
    const a = at(x, -1, deck), b = at(x, 1, deck), c = at(x, 1, well), d = at(x, -1, well);
    if (x < -2) join(faces, a, b, c, d);
    else join(faces, d, c, b, a);
  }
  top.facets = faces;
  return hull;
}
