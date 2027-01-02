import { JUDGED_WATER } from "../data/water.ts";
import type { Detail } from "../ships.ts";
import { box, moving, round, sides, sweep } from "./boat-kit.ts";
import { loft, type Station } from "./hull.ts";
import { type Lathe, type Piece, type Plate, strut, type Vec3 } from "./pieces.ts";
import { propeller, shaft } from "./propeller.ts";

const deck = 3.62, roof = deck + 2.93;
const sections = [
  [-8, 1.78, 1.26], [-7.3, 2.28, 1.12], [-6.3, 2.52, 0.84],
  [-5.2, 2.65, 0.38], [-3.8, 2.65, 0], [1.8, 2.65, 0],
  [4.2, 2.46, 0.08], [5.6, 2.09, 0.24], [6.7, 1.52, 0.5],
  [7.5, 0.83, 0.86], [8, 0.105, 1.16],
];

export function ferryHull() {
  const stations: Station[] = sections.map(([x, width, bottom]) => ({ x, port: width, starboard: width, bottom, rim: deck }));
  return loft(stations, [
    [0.51, 0, "frame-steel", "steel"],
    [0.78, 0.14, "frame-steel", "steel"],
    [0.94, 0.44, "ferry-green", "steel"],
    [0.99, 0.79, "ferry-yellow", "steel"],
    [1, 0.84, "ferry-green", "steel"],
    [1, 0.96, "ferry-yellow", "steel"],
    [1, 1, "teak", "teak"],
  ], JUDGED_WATER["harbour-ferry"], 0.09, "teak", "teak");
}

function runningGear(parts: Piece[], fine: boolean) {
  const pivot: Vec3 = [-6.81, 0.49, 0];
  parts.push(
    shaft("steel", [-5.94, 0.49, 0], 1.62, 0.102),
    shaft("frame-steel", [-5.36, 0.49, 0], 0.64, 0.185),
    strut("frame-steel", [-6.35, 0.49, 0], [-6.06, 0.94, 0], 0.12, 0.2),
    ...moving("propeller", pivot, propeller(pivot, 0.41, fine)),
  );
  const rudder: Vec3 = [-7.53, 1.16, 0];
  parts.push(...moving("rudder", rudder, [
    round("steel", [-7.53, 0.94, 0], 0.073, 0.72, 10),
    sweep("frame-steel", [
      [[-7.45, 0.22, -0.045], [-7.45, 0.22, 0.045], [-7.45, 1.06, 0.045], [-7.45, 1.06, -0.045]],
      [[-7.65, 0.126, -0.066], [-7.65, 0.126, 0.066], [-7.65, 1.08, 0.066], [-7.65, 1.08, -0.066]],
      [[-7.99, 0.23, -0.025], [-7.99, 0.23, 0.025], [-7.99, 0.95, 0.025], [-7.99, 0.95, -0.025]],
    ]),
  ]));
}

function seats(parts: Piece[], fine: boolean) {
  for (const side of sides) {
    const z = side * 1.65;
    for (const x of [-4.35, -2.15, 0.05, 2.25]) {
      parts.push(
        box("frame-steel", [x, deck + 0.213, z], [0.105, 0.438, 0.41]),
        box("frame-steel", [x, deck + 0.415, z], [0.112, 0.062, 0.59]),
        box("frame-steel", [x, deck + 0.71, side * 1.915], [0.067, 0.62, 0.065]),
      );
    }
    const count = fine ? 5 : 2;
    for (let i = 0; i < count; i++) {
      const step = 0.54 / count;
      parts.push(box("walnut", [-1.05, deck + 0.47, z + (i + 0.5) * step - 0.27], [7.14, 0.068, step - 0.014]));
      parts.push(box("teak", [-1.05, deck + 0.55 + (i + 0.5) * step, side * 1.89], [7.14, step - 0.015, 0.067]));
    }
  }
}

function wheelhouse(parts: Piece[], fine: boolean) {
  const top = deck + 2.17;
  parts.push(
    box("ivory", [4.37, top, 0], [2.46, 0.14, 3.45]),
    box("ferry-green", [4.37, top + 0.095, 0], [2.54, 0.059, 3.55]),
    box("ferry-green", [3.32, deck + 0.49, 0], [0.089, 1.004, 1.02]),
    box("glass-clear", [3.32, deck + 1.56, 0], [0.038, 1.16, 1.018]),
    box("ferry-green", [5.38, deck + 0.49, 0], [0.16, 1, 3.04]),
    box("glass-clear", [5.38, deck + 1.56, 0], [0.042, 1.16, 3.02]),
    box("ferry-yellow", [5.39, deck + 1.55, 0], [0.08, 1.198, 0.071]),
    box("ferry-green", [4.97, deck + 0.48, 0], [0.64, 0.98, 1.93]),
    box("frame-steel", [4.93, deck + 1.024, 0], [0.61, 0.14, 1.98]),
    box("ivory", [4.73, deck + 1.112, 0], [0.17, 0.045, 1.35]),
    round("frame-steel", [4.03, deck + 0.355, 0], 0.09, 0.72),
    box("walnut", [4.03, deck + 0.728, 0], [0.49, 0.095, 0.57]),
    box("walnut", [3.82, deck + 0.94, 0], [0.073, 0.42, 0.52]),
  );
  for (const side of sides) {
    const z = side * 1.49;
    for (const x of [3.32, 4.38, 5.39]) parts.push(box("ferry-yellow", [x, deck + 1.075, z], [0.091, 2.167, 0.098]));
    parts.push(
      box("ferry-green", [4.85, deck + 0.5, z], [1.06, 1.015, 0.089]),
      box("glass-clear", [4.85, deck + 1.56, z], [1.04, 1.15, 0.034]),
      box("glass-clear", [3.32, deck + 1.57, side * 1.01], [0.033, 1.13, 0.978]),
      box("ferry-green", [3.32, deck + 0.5, side * 1.01], [0.09, 1.016, 1.028]),
    );
    const hinge: Vec3 = [4.24, deck + 0.05, side * 1.53];
    const door: (Plate | Lathe)[] = [
      box("ferry-green", [3.82, deck + 0.58, z], [0.84, 1.12, 0.073]),
      box("glass-clear", [3.82, deck + 1.565, z], [0.825, 0.89, 0.031]),
      box("ferry-yellow", [3.82, deck + 2.01, z], [0.84, 0.084, 0.074]),
      box("gold-foil", [3.49, deck + 0.98, z], [0.112, 0.044, 0.16]),
    ];
    for (const x of [3.42, 4.22]) door.push(box("ferry-yellow", [x, deck + 1.56, z], [0.052, 0.93, 0.069]));
    for (const y of [deck + 0.34, deck + 1.92]) {
      parts.push(box("gold-foil", [4.31, y + 0.048, side * 1.56], [0.177, 0.037, 0.046]));
      door.push(
        box("gold-foil", [4.21, y, side * 1.52], [0.087, 0.046, 0.044]),
        round("gold-foil", [hinge[0], y + 0.012, hinge[2]], 0.021, 0.034, 8),
      );
    }
    parts.push(...moving(side < 0 ? "port-door" : "starboard-door", hinge, door));
  }
  const pivot: Vec3 = [4.51, deck + 1.02, 0];
  parts.push(shaft("steel", [4.6, pivot[1], 0], 0.24, 0.04));
  const spokes = [shaft("gold-foil", pivot, 0.076, 0.065)];
  const n = fine ? 24 : 12;
  const point = (i: number): Vec3 => [pivot[0], pivot[1] + 0.24 * Math.cos(i * Math.PI * 2 / n), 0.24 * Math.sin(i * Math.PI * 2 / n)];
  for (let i = 0; i < n; i++) {
    spokes.push(strut("walnut", point(i), point(i + 1), 0.033, 0.032));
    if (i % (n / 6) === 0) spokes.push(strut("gold-foil", pivot, point(i), 0.023, 0.022));
  }
  parts.push(...moving("helm", pivot, spokes));
}

function canopy(parts: Piece[], fine: boolean) {
  parts.push(
    box("ferry-green", [-0.85, roof, 0], [8.45, 0.19, 4.66]),
    box("ivory", [-0.85, roof + 0.153, 0], [8.32, 0.16, 4.5]),
    round("ferry-green", [-3.55, roof + 0.82, 0], 0.49, 1.28, 16),
    round("ferry-yellow", [-3.55, roof + 1.35, 0], 0.51, 0.23, 16),
    round("frame-steel", [-3.55, roof + 1.49, 0], 0.518, 0.069, 16),
  );
  for (const side of sides) {
    const z = side * 2.08;
    parts.push(
      box("walnut", [-0.85, roof - 0.22, z], [7.66, 0.17, 0.147]),
      box("ferry-green", [-0.85, deck + 0.145, z], [7.64, 0.296, 0.145]),
    );
    for (let i = 0; i <= 5; i++) {
      const x = i * 1.5 - 4.6;
      parts.push(box("ferry-yellow", [x, deck + 1.46, z], [0.132, 2.948, 0.131]));
      if (fine) parts.push(box("ferry-green", [x, deck + 0.31, z], [0.171, 0.15, 0.178]));
    }
    const light = side < 0 ? "port-light" : "starboard-light";
    parts.push(
      box("frame-steel", [2.9, deck + 2.01, side * 2.25], [0.4, 0.095, 0.4]),
      round(light, [2.9, deck + 2.244, side * 2.27], 0.151, 0.4, fine ? 14 : 8),
      box("frame-steel", [2.9, deck + 2.48, side * 2.25], [0.39, 0.09, 0.39]),
    );
  }
  for (const x of [-4.6, 2.9]) parts.push(box("ferry-yellow", [x, roof - 0.21, 0], [0.14, 0.15, 4.22]));
  for (const x of [-2.4, 0, 2.4]) parts.push(box("paper-light", [x, roof - 0.113, 0], [0.45, 0.09, 0.25]));
}

function rails(parts: Piece[]) {
  for (const side of sides) {
    for (const run of [[[-7.4, 2.02], [-6.4, 2.35], [-5.5, 2.45]], [[5.2, 2.04], [6.4, 1.48], [7.4, 0.75], [7.9, 0]]]) {
      for (const [i, [x, width]] of run.entries()) {
        if (width || side === 1) parts.push(round("frame-steel", [x, deck + 0.49, side * width], 0.041, 0.99, 8));
        if (i) {
          const [prev, w] = run[i - 1];
          for (const y of [0.52, 0.96]) parts.push(strut("walnut", [prev, deck + y, side * w], [x, deck + y, side * width], 0.056, 0.064));
        }
      }
    }
  }
}

export function ferry(detail: Detail = "near"): Piece[] {
  const fine = detail === "near";
  const parts: Piece[] = [...ferryHull().pieces];
  runningGear(parts, fine);
  seats(parts, fine);
  wheelhouse(parts, fine);
  canopy(parts, fine);
  rails(parts);
  return parts;
}
