import { WORKBOAT } from "../data/boats.ts";
import type { Detail } from "../ships.ts";
import { box, moving, round, sides, sweep } from "./boat-kit.ts";
import { loft, type Station } from "./hull.ts";
import { type Piece, strut, type Vec3 } from "./pieces.ts";
import { propeller, shaft } from "./propeller.ts";

const { sizes } = WORKBOAT;
const half = sizes["Hull length"].value / 2;
const beam = sizes["Hull width"].value / 2;
const deck = 0.72;

export function workboatHull() {
  const stations: Station[] = [];
  for (let i = -10; i <= 10; i++) {
    const t = i / 10, rise = Math.max(0, t) ** 4;
    const width = beam * (1 - 0.12 * Math.min(t, 0) ** 2 - 0.86 * Math.max(t, 0) ** 3);
    stations.push({ x: half * t, bottom: rise * 0.49, rim: deck + rise * 0.24, port: width, starboard: width });
  }
  return loft(stations, [
    [0.48, 0, "frame-steel", "steel"],
    [0.77, 0.22, "frame-steel", "steel"],
    [0.89, 0.48, "teal", "steel"],
    [0.98, 0.84, "teal", "steel"],
    [1, 1, "steel", "steel"],
  ], sizes.Draught.value, 0.035, "steel", "deck-grey");
}

function helm(parts: Piece[], fine: boolean) {
  const top = deck + 2.01;
  parts.push(
    box("ivory", [0.91, top, 0], [2.2, 0.12, 2.15]),
    box("teal", [1.52, deck + 0.51, 0], [0.51, 1.04, 1.67]),
    box("frame-steel", [1.39, deck + 1.07, 0], [0.34, 0.14, 1.32]),
    box("aqua-light", [1.31, deck + 1.145, 0], [0.166, 0.029, 0.65]),
    box("glass-clear", [1.75, deck + 1.48, 0], [0.035, 0.92, 1.66]),
    box("ivory", [1.75, deck + 1.48, 0], [0.06, 0.93, 0.055]),
    round("frame-steel", [0.62, deck + 0.37, 0], 0.087, 0.75),
    box("teal", [0.62, deck + 0.76, 0], [0.48, 0.09, 0.54]),
    box("ivory", [0.403, deck + 0.98, 0], [0.085, 0.42, 0.51]),
    box("frame-steel", [0.88, top + 0.39, 0.65], [0.061, 0.77, 0.061]),
    box("aqua-light", [0.88, top + 0.78, 0.65], [0.36, 0.08, 0.091]),
  );
  for (const side of sides) {
    const z = side * 0.86;
    for (const x of [0.05, 1.77]) parts.push(box("ivory", [x, deck + 1.015, z], [0.07, 2.048, 0.07]));
    parts.push(
      box("glass-clear", [1.34, deck + 1.48, z], [0.82, 0.94, 0.026]),
      box("ivory", [0.92, deck + 1.475, z], [0.048, 0.963, 0.054]),
      box("aqua-light", [0.91, top - 0.068, side * 1.05], [2.13, 0.048, 0.055]),
      box("teal", [0.47, deck + 0.47, z], [0.89, 0.08, 0.074]),
      box("teal", [0.91, deck + 0.255, z], [0.06, 0.53, 0.062]),
    );
    if (fine) parts.push(box("aqua-light", [0.05, deck + 1.68, side * 0.916], [0.084, 0.17, 0.067]));
  }
  const pivot: Vec3 = [1.1, deck + 0.96, 0];
  parts.push(shaft("steel", [1.2, pivot[1], 0], 0.23, 0.042, 8));
  const wheel = [shaft("frame-steel", pivot, 0.076, 0.05, 8)];
  const count = fine ? 20 : 10;
  const point = (i: number): Vec3 => [pivot[0], pivot[1] + 0.18 * Math.cos(i * 2 * Math.PI / count), 0.18 * Math.sin(i * 2 * Math.PI / count)];
  for (let i = 0; i < count; i++) {
    wheel.push(strut("frame-steel", point(i), point(i + 1), 0.027, 0.028));
    if (i % (count / 2) === 0) wheel.push(strut("steel", pivot, point(i), 0.025, 0.023));
  }
  parts.push(...moving("helm", pivot, wheel));
}

function outboard(parts: Piece[], fine: boolean) {
  // Steer about y up to 35° either way to clear the transom. The propeller spins about local x.
  const pivot: Vec3 = [-2.96, deck + 0.18, 0];
  parts.push(
    box("steel", [-2.89, deck + 0.06, 0], [0.21, 0.32, 0.48]),
    box("frame-steel", [-2.86, deck + 0.16, 0], [0.19, 0.13, 0.61]),
    box("teal", [-2.39, deck + 0.18, 0], [0.56, 0.36, 1.17]),
  );
  const motor = [
    box("teal", [-3.19, deck + 0.39, 0], [0.49, 0.46, 0.46]),
    box("aqua-light", [-3.19, deck + 0.605, 0], [0.5, 0.049, 0.47]),
    box("frame-steel", [-3.14, 0.61, 0], [0.19, 0.87, 0.17]),
    box("steel", [-3.21, 0.427, 0], [0.375, 0.038, 0.306]),
    shaft("teal", [-3.2, 0.197, 0], 0.32, 0.085),
  ];
  const hub: Vec3 = [-3.39, 0.197, 0];
  parts.push(...moving("motor", pivot, motor), ...moving("propeller", hub, propeller(hub, 0.183, fine), "motor"));
}

export function workboat(detail: Detail = "near"): Piece[] {
  const fine = detail === "near";
  const { pieces, stations } = workboatHull();
  const parts: Piece[] = [...pieces];
  helm(parts, fine);
  outboard(parts, fine);
  for (const side of sides) {
    parts.push(sweep("teal", stations.map(({ x, rim, port }) => {
      const z = side * (port - 0.032);
      return [[x * 1.003, rim - 0.042, z - 0.049], [x * 1.003, rim - 0.042, z + 0.049],
        [x * 1.003, rim + 0.164, z + 0.049], [x * 1.003, rim + 0.164, z - 0.049]];
    })));
    for (const x of [-1.65, -0.85]) {
      const z = side * 0.385;
      parts.push(box("walnut", [x, deck + 0.24, z], [0.69, 0.49, 0.62]));
      for (const end of sides) {
        parts.push(box("teak", [x + end * 0.245, deck + 0.253, z], [0.068, 0.515, 0.639]));
      }
      if (fine) for (const y of [0.08, 0.24, 0.4]) {
        parts.push(box("teak", [x, deck + y, z], [0.698, 0.126, 0.626]));
      }
    }
    parts.push(round("teak", [-0.24, deck + 0.17, side * 0.39], 0.21, 0.36, 10));
    parts.push(round("ivory", [-0.24, deck + 0.351, side * 0.39], 0.234, 0.036, 10));
  }
  return parts;
}
