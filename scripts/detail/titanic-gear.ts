// The Titanic's boats, cranes and deck gear.
import { BOATS, half, shell } from "../../src/model/titanicplan.ts";
import { chance, type Part, shade, type V3 } from "./kit.ts";
import { A, B, BOAT, BRASS, C, DARK, type P2, SIDES, TEAK, WHITE, WOOD, bench, bollard, box, capstan, cowl, deck, house, mix, rail, skin, spread, steps, wire } from "./titanic-parts.ts";
import { pairs, winch } from "./titanic-decks.ts";

function lifeboat(part: Part, x: number, y: number, z: number, long: number, beam: number, deep: number, covered = true): void {
  const ts = steps(12, -1, 1);
  const width = (t: number) => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.6));
  const rise = (t: number) => 0.32 * t * t;
  const ribs: P2[] = [[0.02, 0], [0.42, 0.06], [0.72, 0.24], [0.92, 0.52], [1, 1]];
  for (const s of SIDES) {
    skin(part, "house", ribs.map(([w, h]) => ts.map((t): V3 => [x + t * (long / 2) * mix(0.93, 1, h), y + h * (deep + rise(t)) + (1 - h) * 0.22 * t ** 4, z + s * Math.max(0.03, (w * beam * width(t)) / 2)])), (r) => shade(WHITE, r % 2 ? 1 : 0.96), () => [x, y + deep, z]);
    for (const [a, b] of pairs(ts)) part.beam("planks", [x + (a * long) / 2, y + deep + rise(a), z + (s * beam * width(a)) / 2], [x + (b * long) / 2, y + deep + rise(b), z + (s * beam * width(b)) / 2], 0.1, 0.1, [0, 1, 0], WOOD);
    if (covered) skin(part, "foam", [1, 0.55, 0].map((w) => ts.map((t): V3 => [x + (t * long) / 2, y + deep + rise(t) + 0.06 + 0.34 * (1 - w * w) * (1 - 0.6 * t * t), z + (s * w * beam * width(t)) / 2])), (_, i) => shade("#c9c1ab", 0.95 + 0.08 * chance(i, x)), () => [x, y, z]);
  }
  part.beam("house", [x - long * 0.46, y - 0.03, z], [x + long * 0.46, y - 0.03, z], 0.12, 0.08, [0, 1, 0], shade(WHITE, 0.85));
  // the grab lines looped along the sides
  for (const s of SIDES) for (let i = 1; i < 11; i++) {
    const p = (t: number, d: number): V3 => [x + (t * long) / 2, y + deep * 0.86 + rise(t) - d, z + s * ((beam * width(t)) / 2 + 0.02)];
    const [a, b] = [ts[i], ts[i + 1]];
    part.pipe("shell", [p(a, 0), p((a + b) / 2, 0.2), p(b, 0)], 0.013, "#8a7b5c", 3);
  }
}

export function boats(part: Part): void {
  const z = 12.95;
  for (const s of SIDES) {
    BOATS.forEach((x, i) => {
      const small = i === 0;
      const [long, beam, deep] = small ? [7.67, 2.18, 0.91] : [9.14, 2.77, 1.22];
      const y = BOAT + 0.72;
      lifeboat(part, x, y, s * z, long, beam, deep, !small);
      for (const e of SIDES) {
        // chocks, the Welin davit with its toothed quadrant, and the falls
        part.beam("house", [x + e * long * 0.26, BOAT, s * z], [x + e * long * 0.26, y + 0.12, s * z], 1.7, 0.14, [0, 0, 1], WHITE);
        const dx = x + e * (long / 2 + 0.28);
        const arm: V3[] = [[dx, BOAT + 0.35, s * 13.3], [dx, BOAT + 1.6, s * 12.95], [dx, BOAT + 3.1, s * 12.85], [dx - e * 0.18, BOAT + 3.95, s * 12.85], [dx - e * 0.62, BOAT + 4.45, s * 12.85], [dx - e * 1.12, BOAT + 4.6, s * 12.85]];
        part.pipe("house", arm, 0.15, WHITE, 8, 0.085);
        part.beam("house", [dx, BOAT + 0.05, s * 12.1], [dx, BOAT + 0.05, s * 14.2], 0.5, 0.12, [1, 0, 0], shade(WHITE, 0.9));
        for (const w of SIDES) part.beam("house", [dx + w * 0.2, BOAT + 0.05, s * 14], [dx + w * 0.2, BOAT + 1.15, s * 13], 0.16, 0.05, [1, 0, 0], WHITE);
        part.beam("shell", [dx, BOAT + 0.95, s * 12.2], [dx, BOAT + 0.95, s * 14], 0.09, 0.09, [1, 0, 0], "#5d5f61");
        part.flat("house", [[dx, BOAT + 0.12, s * 12.6], [dx, BOAT + 0.12, s * 13.9], [dx, BOAT + 0.75, s * 13.65], [dx, BOAT + 0.95, s * 13.1]], shade(WHITE, 0.92), [e, 0, 0]);
        const head = arm[5];
        for (const w of [-0.07, 0.07]) wire(part, [head[0] + w, head[1] - 0.1, head[2]], [head[0] + w, y + deep + 0.75, s * z], 0.018, "#b9a985");
        for (const q of [head[1] - 0.25, y + deep + 0.7]) part.egg("planks", [head[0], q, head[2]], [0.1, 0.17, 0.08], WOOD, 8, 4);
      }
    });
    // the folding boats: one inboard of each small cutter, one on the officers' roof
    lifeboat(part, 63.9, BOAT + 0.15, s * 9.7, 8.36, 2.44, 0.62);
    lifeboat(part, 50.6, 31.55, s * 4.9, 8.36, 2.44, 0.62);
  }
}

function crane(part: Part, x: number, y: number, z: number, way: number, turn: number, reach = 8.4): void {
  part.turn("house", { at: [x, z], segs: 14, profile: [[1.15, y], [1.15, y + 0.5], [0.95, y + 0.55], [0.01, y + 0.56]], colour: WHITE });
  part.beam("house", [x, y + 0.5, z], [x, y + 3.9, z], 0.75, 0.75, [1, 0, 0], WHITE, 0.8);
  const [dx, dz] = [Math.cos(turn) * way, Math.sin(turn)];
  const at = (r: number, h: number, w = 0): V3 => [x + dx * r - dz * w, y + h, z + dz * r + dx * w];
  for (const w of [-0.3, 0.3]) {
    part.beam("house", at(0.45, 0.95, w), at(reach, 5.4, w * 0.35), 0.24, 0.1, [0, 1, 0], WHITE, 0.7);
    wire(part, at(0.3, 3.8, w), at(reach, 5.45, w * 0.35), 0.035, "#77736a");
  }
  for (let i = 1; i < 9; i++) part.beam("house", at(0.45 + (i * (reach - 0.45)) / 9, 0.95 + (i * 4.45) / 9, -0.3 + i * 0.022), at(0.45 + ((i + 0.6) * (reach - 0.45)) / 9, 0.95 + ((i + 0.6) * 4.45) / 9, 0.3 - i * 0.022), 0.06, 0.06, [0, 1, 0], WHITE);
  part.pipe("shell", [at(reach, 5.4, -0.2), at(reach, 5.4, 0.2)], 0.24, DARK, 10);
  wire(part, at(reach, 5.3), at(reach, 3.4), 0.03, "#77736a");
  part.egg("shell", at(reach, 3.2), [0.14, 0.26, 0.14], DARK, 8, 5);
  house(part, box(x - way * 0.4 - 0.55, x - way * 0.4 + 0.55, z - 0.6, z + 0.6), y + 0.55, y + 1.8, { eave: 0.02, thick: 0.05 });
}

function hatch(part: Part, x: number, y: number, long: number, wide: number, z = 0): void {
  house(part, box(x - long / 2, x + long / 2, z - wide / 2, z + wide / 2), y, y + 0.75, { eave: 0.02, thick: 0.06, wall: shade(WHITE, 0.9), roof: "#5a5b52" });
  for (const q of spread(x - long / 2, x + long / 2, 1.2)) part.beam("planks", [q, y + 0.86, z - wide / 2], [q, y + 0.86, z + wide / 2], 0.12, 0.06, [1, 0, 0], WOOD);
}

export function gear(part: Part): void {
  for (const s of SIDES) {
    crane(part, 82, C, s * 6.9, 1, s * 0.12);
    crane(part, -106, B, s * 7, 1, s * 0.1);
    crane(part, -88, C, s * 7.1, -1, s * 0.1);
    crane(part, -75.7, A, s * 11.5, -1, s * 0.06);
  }
  hatch(part, 88.5, C, 5.2, 4.6);
  hatch(part, 82.4, C, 2.6, 3.2);
  hatch(part, 104.6, B, 4.4, 3.4);
  hatch(part, -91.6, C, 4.4, 4.6);
  hatch(part, -99, C, 3, 4.6);
  for (const s of SIDES) {
    winch(part, 85.4, C, s * 3.4);
    winch(part, -95.4, C, s * 2.6);
  }
  // the forecastle: windlass, cables, capstans, breakwater, the spare anchor in its well and the crane that lifts it
  for (const s of SIDES) {
    capstan(part, 116.8, B, s * 1.9, 0.62);
    capstan(part, 112.4, B, s * 4.6);
    capstan(part, 107.6, B, s * 6.4);
    const links = [...steps(16, 116.2, 124.4)];
    for (const [i, x] of links.entries()) part.beam("shell", [x, B + 0.12, s * mix(1.9, 2.5, i / 16)], [x + 0.42, B + 0.12, s * mix(1.9, 2.5, (i + 0.8) / 16)], i % 2 ? 0.3 : 0.09, i % 2 ? 0.09 : 0.3, [0, 0, 1], DARK);
    part.disc("shell", [124.9, B + 0.05, s * 2.55], [0, 1, 0], 0.55, "#0b0b0c", { sides: 12 });
    part.turn("shell", { at: [124.9, s * 2.55], segs: 12, profile: [[0.75, B], [0.7, B + 0.22], [0.52, B + 0.24], [0.5, B + 0.02]], colour: DARK });
    part.beam("house", [109.4, B + 0.35, 0], [105.5, B + 0.35, s * 8.2], 0.7, 0.08, [0, 1, 0], WHITE);
    for (const [x, z] of [[128.4, 2.2], [121, 5.2], [113.2, 7.8], [103, 9.9], [98, 10.4]] as const) bollard(part, x, B, s * z);
    for (const [x, z] of [[-129.4, 6.2], [-122, 9], [-112.6, 10.6], [-104.4, 11.2]] as const) bollard(part, x, B, s * z);
    for (const [x, z] of [[-126.6, 3.6], [-113.8, 6.4]] as const) capstan(part, x, B, s * z);
    for (const [x, z, r] of [[101.6, 4.6, 0.32], [110, 2.9, 0.3], [97, 6.6, 0.34], [-108.8, 4.4, 0.34], [-117.6, 3.4, 0.3]] as const) cowl(part, x, s * z, B, 1.5, r, [1, s * 0.2]);
    rail(part, spread(95.4, 132.6, 2.4).map((x): V3 => [x, B, s * (half(x, B) - 0.14)]), { bars: 4 });
    const u = [...steps(9).map((q) => 0.03 * q * q), ...steps(8, 0.04, 0.118)].map((q) => shell(q, B));
    rail(part, u.map(([x, z]): V3 => [x + 0.15, B, s * Math.max(0, z - 0.14)]), { bars: 4, gap: 1.2 });
    rail(part, [[95.4, B, s * (half(95.4, B) - 0.14)], [95.2, B, s * 5]], { bars: 4 });
    rail(part, [[-102.4, B, s * (half(-102.4, B) - 0.14)], [-102.4, B, s * 5]], { bars: 4 });
    // ladders from the wells
    for (const [xa, xb, z] of [[91.6, 94.4, 8.8], [-99.4, -102.2, 9.4], [-80.6, -78.2, 7.4]] as const) stairs(part, [xa, C, s * z], [xb, B, s * z], 0.9);
    for (const x of [-119, -115, -110.6]) bench(part, x, B, s * 2.2, 2.2);
  }
  rail(part, [[95.2, B, -5], [95.2, B, 5]], { bars: 4 });
  rail(part, [[-102.4, B, -5], [-102.4, B, 5]], { bars: 4 });
  part.beam("shell", [128.6, B + 0.32, 0], [131.4, B + 0.32, 0], 0.4, 0.4, [0, 0, 1], DARK);
  part.beam("shell", [128.4, B + 0.36, -1.35], [128.4, B + 0.36, 1.35], 0.72, 0.6, [1, 0, 0], DARK);
  part.pipe("house", [[127.4, B, 0], [127.4, B + 3.9, 0]], 0.2, WHITE, 10, 0.16);
  part.pipe("house", [[127.3, B + 0.7, 0], [121.6, B + 5.1, 0]], 0.16, WHITE, 10, 0.1);
  wire(part, [127.4, B + 3.8, 0], [121.6, B + 5.1, 0], 0.035);
  wire(part, [121.6, B + 5.1, 0], [121.7, B + 2.6, 0], 0.035);
  // the docking bridge on the poop
  const dock = B + 2.5;
  deck(part, dock, -121, -118.4, () => 11.4, { under: true });
  for (const s of SIDES) for (const z of [2.4, 5.6, 8.6, 11.1]) for (const x of [-120.9, -118.5]) part.pipe("house", [[x, B, s * z], [x, dock, s * z]], 0.06, WHITE, 6);
  rail(part, [[-121, dock, -11.4], [-121, dock, 11.4], [-118.4, dock, 11.4], [-118.4, dock, -11.4], [-121, dock, -11.4]], { bars: 3 });
  for (const s of SIDES) stairs(part, [-123.4, B, s * 3.4], [-121, dock, s * 3.4], 0.8);
  for (const z of [-3, 0, 3]) part.turn("bronze", { at: [-119.7, z], segs: 10, profile: [[0.16, dock], [0.09, dock + 0.2], [0.09, dock + 0.85], [0.22, dock + 0.95], [0.22, dock + 1.25], [0.01, dock + 1.32]], colour: BRASS });
  // the third class entrance on the poop, and lamps on posts
  house(part, box(-112.8, -109.8, -2, 2), B, B + 2.2, { eave: 0.1 });
  for (const x of [-52, -30, -6, 12, 34]) for (const s of SIDES) part.ball("pane-lit", [x, A + 2.55, s * 11.8], 0.12, "#8a8272", 6);
  // the stairs from the promenade up to the boats
  for (const s of SIDES) {
    stairs(part, [66.8, BOAT - 2.9, s * 11.3], [69.4, BOAT, s * 11.3], 0.9);
    stairs(part, [-73.8, A, s * 9.9], [-71, BOAT, s * 9.9], 0.9);
    stairs(part, [-80.4, B, s * 10.6], [-78.1, A, s * 10.6], 0.9);
  }
}
function stairs(part: Part, a: V3, b: V3, wide: number): void {
  for (const e of SIDES) {
    part.beam("house", [a[0], a[1], a[2] + (e * wide) / 2], [b[0], b[1], b[2] + (e * wide) / 2], 0.22, 0.05, [0, 1, 0], WHITE);
    part.pipe("house", [[a[0], a[1] + 0.95, a[2] + (e * wide) / 2], [b[0], b[1] + 0.95, b[2] + (e * wide) / 2]], 0.03, WOOD, 4);
    for (const t of [0.05, 0.5, 0.95]) part.pipe("house", [[mix(a[0], b[0], t), mix(a[1], b[1], t), a[2] + (e * wide) / 2], [mix(a[0], b[0], t), mix(a[1], b[1], t) + 0.95, a[2] + (e * wide) / 2]], 0.022, WHITE, 3);
  }
  const n = Math.round(Math.abs(b[1] - a[1]) / 0.23);
  for (let i = 1; i < n; i++) part.beam("planks", [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n), a[2] - wide / 2], [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n), a[2] + wide / 2], 0.26, 0.04, [1, 0, 0], TEAK);
}
