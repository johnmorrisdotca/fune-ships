import type { Detail } from "../ships.ts";
import { box, moving, round, sides, sweep } from "./boat-kit.ts";
import { type Piece, strut, type Vec3 } from "./pieces.ts";
import { shaft } from "./propeller.ts";
import { deck, yachtHull } from "./yacht-hull.ts";
import { rig } from "./yacht-rig.ts";

export { yachtHull };

function steering(parts: Piece[], fine: boolean) {
  const rudder: Vec3 = [-4.58, 1.56, 0];
  const blade = (x: number, low: number, high: number, w: number): Vec3[] => [
    [x, low, -w], [x, low, w], [x, high, w], [x, high, -w],
  ];
  parts.push(...moving("rudder", rudder, [
    round("steel", [-4.58, 1.41, 0], 0.047, 0.64),
    sweep("yacht-bottom", [blade(-4.42, 0.56, 1.35, 0.02), blade(-4.63, 0.42, 1.41, 0.052), blade(-4.99, 0.45, 1.43, 0.046), blade(-5.13, 0.67, 1.37, 0.018)]),
  ]));
  const pivot: Vec3 = [-3.83, 3.35, 0];
  const wheel = [shaft("steel", pivot, 0.16, 0.07, 12)];
  const count = fine ? 36 : 16;
  const point = (i: number): Vec3 => {
    const a = (i * 2 * Math.PI) / count;
    return [pivot[0], pivot[1] + 0.44 * Math.sin(a), 0.44 * Math.cos(a)];
  };
  for (let i = 0; i < count; i++) {
    wheel.push(strut("walnut", point(i), point(i + 1), 0.035, 0.034));
    if (i % (fine ? 6 : 4) === 0) wheel.push(strut("steel", pivot, point(i), 0.018, 0.022));
  }
  parts.push(
    round("yacht-hull", [-3.69, 2.89, 0], 0.135, 0.94, 16),
    round("dark", [-3.69, 3.39, 0], 0.154, 0.15, 16),
    round("glass", [-3.69, 3.475, 0], 0.116, 0.048, 16),
    ...moving("helm", pivot, wheel),
  );
}

function cockpit(parts: Piece[], fine: boolean) {
  const boards = fine ? 10 : 4;
  for (let i = 0; i < boards; i++) {
    const w = 1.48 / boards;
    parts.push(box("teak", [-3.48, 2.431, (i + 0.5) * w - 0.74], [3.37, 0.016, w - 0.005]));
  }
  for (const s of sides) {
    parts.push(
      box("yacht-hull", [-3.45, 2.62, s * 0.62], [3.34, 0.4, 0.32]),
      box("walnut", [-3.45, 2.834, s * 0.6], [3.36, 0.03, 0.38]),
      box("teak", [-3.45, 2.864, s * 0.6], [3.32, 0.03, 0.34]),
      box("yacht-hull", [-3.36, 3.07, s * 0.924], [3.68, 0.31, 0.196]),
      box("teak", [-3.36, 3.24, s * 0.924], [3.68, 0.032, 0.206]),
    );
    for (const x of [-4.34, -2.06]) {
      parts.push(
        round("steel", [x, 3.3, s * 0.945], 0.144, 0.083),
        round("engine-metal", [x, 3.43, s * 0.945], 0.096, 0.21),
        round("steel", [x, 3.553, s * 0.945], 0.126, 0.04),
      );
      if (fine) {
        for (let j = 0; j < 4; j++) {
          parts.push(round("boat-cloth", [x, 3.37 + j * 0.022, s * 0.945], 0.105, 0.019, 12));
        }
        parts.push(strut("steel", [x, 3.57, s * 0.945], [x + 0.18, 3.63, s * 0.945], 0.032, 0.022));
        parts.push(round("dark", [x + 0.18, 3.66, s * 0.945], 0.027, 0.12));
      }
    }
    for (const x of [-4.77, -3.08, -2.21]) {
      parts.push(box("walnut", [x, 2.8, s * 0.452], [0.088, 0.031, 0.034]));
    }
  }
  for (const [x, y, w] of [[-5.09, 2.54, 0.84], [-5.28, 2.7, 0.86], [-5.49, 2.89, 0.86]]) {
    parts.push(box("teak", [x, y, 0], [0.18, 0.062, w]));
  }
  parts.push(box("teak", [-5.76, 2.936, 0], [0.24, 0.048, 1.12]));
}

function cabin(parts: Piece[], fine: boolean) {
  const cross = (x: number, width: number, high: number): Vec3[] => [
    [x, deck, -width], [x, deck, width], [x, high - 0.09, width * 0.85],
    [x, high, width * 0.64], [x, high, -width * 0.64], [x, high - 0.09, -width * 0.85],
  ];
  parts.push(sweep("yacht-hull", [cross(-1.71, 1.08, 3.69), cross(-1.1, 1.13, 3.74), cross(0.9, 1.05, 3.62), cross(1.82, 0.85, 3.5), cross(2.36, 0.65, 3.17)]));
  for (const s of sides) {
    const edge = (x: number, y: number, w: number): Vec3 => [x, y, s * w];
    for (const [a, b, w, v, high, low] of [
      [-1.52, -0.34, 1.125, 1.099, 3.49, 3.25], [-0.26, 0.77, 1.08, 1.045, 3.46, 3.23],
      [0.87, 1.65, 1.039, 0.884, 3.4, 3.18],
    ]) {
      const pane = (x: number, width: number): Vec3[] => [
        edge(x, low, width), edge(x, high, width - 0.05),
        edge(x, high, width - 0.13), edge(x, low, width - 0.08),
      ];
      const row = (x: number, width: number) => s < 0 ? pane(x, width).reverse() : pane(x, width);
      parts.push(sweep("glass-dome", [row(a, w), row(b, v)]));
      parts.push(strut("cabin-light", edge(a + 0.03, low + 0.055, w - 0.003), edge(b - 0.03, low + 0.055, v - 0.003), 0.025, 0.02));
    }
    parts.push(
      strut("teak", edge(-1.6, 3.74, 0.62), edge(1.59, 3.57, 0.52), 0.06, 0.063),
      box("walnut", [-1.75, 3.24, s * 0.39], [0.088, 0.69, 0.057]),
      box("cabin-light", [-1.77, 3.54, s * 0.6], [0.077, 0.145, 0.27]),
    );
  }
  parts.push(box("teak", [-1.76, 3.26, 0], [0.11, 0.67, 0.74]));
  for (const y of [3.04, 3.22, 3.4]) parts.push(box("walnut", [-1.822, y, 0], [0.016, 0.018, 0.72]));
  for (const [x, y, w] of [[-1.16, 3.78, 0.73], [2.83, 3.035, 0.59], [4.19, 3.08, 0.49]]) {
    parts.push(box("dark", [x, y, 0], [0.62, 0.092, w]), box("glass-dome", [x, y + 0.051, 0], [0.54, 0.02, w - 0.082]));
    if (fine) for (const s of sides) parts.push(box("steel", [x + 0.3, y + 0.069, s * 0.15], [0.063, 0.04, 0.076]));
  }
}

function fittings(parts: Piece[], fine: boolean) {
  const { stations } = yachtHull();
  for (const s of sides) {
    const rail = (x: number, y: number, w: number): Vec3 => [x, y, s * (w - 0.086)];
    let previous: Vec3 | undefined;
    for (const [i, { x, rim, port }] of stations.entries()) {
      if (Math.abs(x) < 1.15 && x !== 0) continue;
      if (!fine && i % 2 !== 0 && x < 5.4) continue;
      if (x > 5.74 || (x > -5.9 && x < -5.2)) continue;
      const base = rail(x, rim, port);
      const top = rail(x, rim + 0.62, port);
      parts.push(strut("steel", base, top, 0.027, 0.027));
      if (previous) {
        parts.push(strut("steel", previous, top, 0.018, 0.018));
        if (fine) parts.push(strut("steel", [previous[0], previous[1] - 0.29, previous[2]], [top[0], top[1] - 0.29, top[2]], 0.012, 0.012));
      }
      previous = top;
    }
    parts.push(
      strut("steel", [5.4, 3.65, s * 0.204], [5.4, 3.71, s * 0.208], 0.055, 0.045),
      round(s < 0 ? "port-light" : "starboard-light", [5.4, 3.71, s * 0.208], 0.053, 0.095, 8),
      box("steel", [-5.65, 2.96, s * 1.02], [0.26, 0.08, 0.057]),
      box("steel", [4.74, 3.08, s * 0.47], [0.22, 0.07, 0.052]),
    );
  }
  parts.push(strut("steel", [5.74, 3.69, -0.024], [5.74, 3.69, 0.024], 0.026, 0.025));
  parts.push(round("stern-light", [-5.83, 3.54, 0], 0.027, 0.052, 12));
  parts.push(strut("steel", [-5.83, 2.92, 0], [-5.83, 3.51, 0], 0.021, 0.021));
  for (const x of [-5.77, -5.49]) parts.push(box("steel", [x, 2.93, 0], [0.032, 0.11, 0.94]));
}

export function yacht(detail: Detail = "near"): Piece[] {
  const parts: Piece[] = [...yachtHull().pieces];
  const fine = detail === "near";
  cockpit(parts, fine);
  cabin(parts, fine);
  steering(parts, fine);
  fittings(parts, fine);
  rig(parts, fine);
  return parts;
}
