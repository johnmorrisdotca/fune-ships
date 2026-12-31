// The Titanic's funnels, masts and rigging.
import { FUNNELS, half, sheerAt } from "../../src/model/titanicplan.ts";
import { chance, type Part, shade, type V3 } from "./kit.ts";
import { pairs } from "./titanic-decks.ts";
import { A, B, BOAT, BRASS, BUFF, clamp, DARK, LINE, MAST, mix, SIDES, skin, spread, steps, TOP, WHITE, WOOD, wire } from "./titanic-parts.ts";

export function funnels(part: Part): void {
  const foot = 31.35;
  const top = 53.3;
  const [a, b] = [3.74, 2.9];
  const round = steps(36, 0, Math.PI * 2);
  FUNNELS.forEach((funnel, n) => {
    const lean = (funnel.top - funnel.foot) / (top - foot);
    const at = (q: number, y: number, g = 1, d = 0): V3 => [funnel.foot + lean * (y - foot) + Math.cos(q) * (a * g + d), y - Math.cos(q) * a * lean * -1 * 0, Math.sin(q) * (b * g + d)];
    // square to its own axis: the rim is lower aft
    const put = (q: number, y: number, d = 0): V3 => {
      const p = at(q, y, 1, d);
      return [p[0], p[1] - Math.cos(q) * a * lean * clamp((y - foot) / 3, 0, 1), p[2]];
    };
    const away = ([, y]: V3): V3 => [funnel.foot + lean * (y - foot), y, 0];
    const ring = (y0: number, y1: number, d: number, colour: string) => skin(part, "house", [put2(y0, -0.02), put2(y0, d), put2(y1, d), put2(y1, -0.02)], () => colour, (p) => {
      const o = away(p);
      return [o[0], (y0 + y1) / 2, 0];
    });
    const put2 = (y: number, d: number) => round.map((q) => put(q, y, d));
    const crown = top - 6.1;
    const buff = [foot, foot + 3, foot + 6.2, foot + 9.4, foot + 12.6, crown];
    skin(part, "house", buff.map((y) => put2(y, 0)), (r, i) => shade(BUFF, 0.97 + 0.06 * chance(r, Math.floor(i / 6), n)), away);
    skin(part, "shell", [crown, crown + 2, crown + 4, top].map((y) => put2(y, 0)), (r, i) => shade("#1b1b1d", 0.95 + 0.2 * chance(r, Math.floor(i / 6), n)), away);
    skin(part, "soot", [top, top - 4].map((y) => round.map((q) => put(q, y, -0.16))), () => "#0d0c0c", (p) => {
      const o = away(p);
      return [o[0] + (p[0] - o[0]) * 3, p[1], p[2] * 3];
    });
    skin(part, "shell", [round.map((q) => put(q, top, 0)), round.map((q) => put(q, top, -0.16))], () => "#29292b", ([x, , z]) => [x, 0, z]);
    skin(part, "soot", [round.map((q) => put(q, top - 4, -0.16)), round.map((): V3 => [funnel.foot + lean * (top - 4 - foot), top - 4, 0])], () => "#050505", ([x, , z]) => [x, 0, z]);
    ring(top - 0.42, top - 0.2, 0.09, "#222224");
    ring(crown - 0.12, crown + 0.12, 0.1, "#3a2a1e");
    for (const y of buff.slice(1, -1)) ring(y - 0.05, y + 0.05, 0.035, shade(BUFF, 0.93));
    ring(foot - 0.3, foot + 0.35, 0.22, WHITE);
    // the steam pipes before and behind it, each of a big and a small one
    for (const e of SIDES) {
      const q = e > 0 ? 0 : Math.PI;
      const up = e > 0 ? top - 4.1 : top - 3.6;
      for (const [w, r, tall] of [[0, 0.21, up], [0.42, 0.11, up - 1.3], [-0.42, 0.11, up - 1.3]] as const) {
        const line = [foot, up * 0.5 + foot * 0.5, tall].map((y): V3 => {
          const p = put(q, y, 0.34);
          return [p[0], p[1], w];
        });
        part.pipe("house", line, r, BUFF, 8);
        const end = line[2];
        part.pipe("shell", [end, [end[0], end[1] + 0.35, w]], r * 1.25, "#2b2a2a", 8);
      }
      for (const y of spread(foot + 2, up - 2, 3.4)) {
        const p = put(q, y, 0.17);
        part.beam("house", [p[0], p[1], -0.5], [p[0], p[1], 0.5], 0.3, 0.07, [1, 0, 0], shade(BUFF, 0.8));
      }
    }
    // a ladder up the side, and the whistles on the first two
    for (const s of SIDES) {
      const q0 = s * 1.95;
      const rungs = spread(foot + 0.6, top - 0.7, 0.75);
      for (const dq of [-0.045, 0.045]) part.pipe("shell", [foot + 0.4, (foot + top) / 2, top - 0.4].map((y) => put(q0 + dq, y, 0.13)), 0.022, "#4a3a2a", 3);
      for (const y of rungs) part.pipe("shell", [put(q0 - 0.045, y, 0.13), put(q0 + 0.045, y, 0.13)], 0.016, "#4a3a2a", 3);
    }
    if (n < 2) {
      const p = put(0, top - 7.4, 0.95);
      part.beam("house", [p[0] - 0.7, p[1] - 0.25, 0], [p[0] + 0.35, p[1] - 0.25, 0], 1.3, 0.1, [0, 0, 1], shade(BUFF, 0.8));
      for (const [z, r, h] of [[0, 0.19, 1.15], [0.42, 0.15, 0.85], [-0.42, 0.15, 0.85]] as const) part.turn("bronze", { at: [p[0], z], segs: 10, profile: [[r * 0.5, p[1] - 0.2], [r * 0.5, p[1]], [r, p[1] + 0.05], [r, p[1] + h], [r * 0.5, p[1] + h + 0.12], [0.01, p[1] + h + 0.16]], colour: BRASS });
    }
    // the guys
    const aft = n === 3;
    for (const s of SIDES)
      for (const [q, dx, z, y] of [[0.35, 14.5, 7.2, BOAT + 0.3], [0.75, 9.4, 9.6, BOAT], [1.25, 3.4, 10.2, BOAT], [1.75, -1.5, 10.2, BOAT], [2.3, -7, 9.7, BOAT], [2.75, aft ? -13 : -12.2, 7.4, BOAT + 0.4]] as const) {
        const x = Math.min(70, funnel.foot + dx);
        const end: V3 = [x, x > 39 && z < 7.2 ? 31.4 : y, s * z];
        wire(part, put(s * q, crown - 0.2, 0.05), end, 0.026);
      }
  });
}

export function masts(part: Part): void {
  const fore = { x: 98.7, y: B, tx: 90.3, ty: TOP - sheerAt(90.3) };
  const main = { x: -82.6, y: B, tx: -91.6, ty: TOP - sheerAt(-91.6) };
  for (const [n, mast] of [fore, main].entries()) {
    const at = (y: number, d = 0): V3 => [mix(mast.x, mast.tx, (y - mast.y) / (mast.ty - mast.y)) + d, y, 0];
    part.pipe("house", steps(6, mast.y, 56).map((y) => at(y)), 0.46, MAST, 14, 0.3);
    part.pipe("planks", steps(3, 55.4, mast.ty).map((y) => at(y)), 0.24, shade(MAST, 0.85), 10, 0.1);
    part.turn("house", { at: [mast.x, 0], segs: 14, profile: [[0.8, mast.y], [0.75, mast.y + 0.25], [0.5, mast.y + 0.4]], colour: WHITE });
    for (const y of [44.6, 55.7, 64.5]) part.pipe("shell", [at(y - 0.16), at(y + 0.16)], y > 60 ? 0.24 : y > 50 ? 0.36 : 0.44, "#3a2c20", 10);
    part.ball("bronze", at(mast.ty + 0.1), 0.16, BRASS, 10);
    // shrouds to the ship's sides, with ratlines on the lower ones
    const deckY = n ? A : LINE;
    const base = (i: number): V3 => {
      const x = n ? -82.4 - i * 2.1 : 95.6 - i * 2.5;
      const y = n ? (i < 2 ? A : LINE) : LINE;
      return [x, y, n && i < 2 ? 8.4 : half(x, y) - 0.12];
    };
    for (const s of SIDES) {
      const feet = [0, 1, 2, 3, 4, 5].map((i): V3 => {
        const [x, y, z] = base(i);
        return [x, y, s * z];
      });
      feet.forEach((foot, i) => {
        wire(part, at(i < 4 ? 44.6 : 55.7), foot, 0.034);
        part.pipe("shell", [foot, [mix(foot[0], at(44.6)[0], 0.04), foot[1] + 0.8, foot[2] * 0.96]], 0.07, "#2b2a28", 5);
      });
      const [p, q] = n ? [feet[2], feet[3]] : [feet[0], feet[1]];
      const head = at(44.6);
      const on = (foot: V3, y: number): V3 => [mix(foot[0], head[0], (y - foot[1]) / (head[1] - foot[1])), y, mix(foot[2], 0, (y - foot[1]) / (head[1] - foot[1]))];
      for (const y of spread(deckY + 1.6, 42.6, 0.42)) if (y > p[1] + 0.5) part.pipe("shell", [on(p, y), on(q, y)], 0.016, "#5b5040", 3);
    }
    // stays fore and aft
    const stays: V3[] = n ? [[-119.5, B, 0], [-47.5, 32.4, 1.8], [-47.5, 32.4, -1.8], [-62, 31.4, 0]] : [[133.6, B + 0.6, 0], [133.2, B + 0.4, 0], [120, B + 0.2, 0], [78, B, 8]];
    for (const [i, foot] of stays.entries()) wire(part, at([70, 55.7, 44.6, 55.7][i]), foot, 0.034);
    if (!n) wire(part, at(55.7), [78, B, -8], 0.034);
  }
  // the crow's nest, 95 ft over the water, with its bell, and the masthead light above it
  const cy = 39.3 - sheerAt(96);
  const nx = mix(fore.x, fore.tx, (cy - fore.y) / (fore.ty - fore.y));
  part.turn("house", { at: [nx + 0.86, 0], segs: 14, profile: [[0.15, cy - 0.5], [0.72, cy], [0.76, cy + 1.15], [0.8, cy + 1.2], [0.7, cy + 1.2], [0.68, cy + 0.05], [0.01, cy + 0.04]], colour: WHITE });
  part.beam("shell", [nx - 0.3, cy + 2.4, 0], [nx + 0.55, cy + 2.4, 0], 0.07, 0.07, [0, 1, 0], DARK);
  part.egg("bronze", [nx + 0.5, cy + 2.15, 0], [0.16, 0.19, 0.16], BRASS, 10, 6);
  part.beam("shell", [nx - 1.1, cy + 5.95, 0], [nx - 0.25, cy + 5.95, 0], 0.4, 0.07, [0, 0, 1], DARK);
  part.turn("bronze", { at: [nx - 0.4, 0], segs: 8, profile: [[0.16, cy + 6], [0.18, cy + 6.5], [0.01, cy + 6.6]], colour: BRASS });
  // the wireless aerial between the masts, on its two spreaders, and the lead down to the Marconi house
  const [e1, e2]: V3[] = [[82, 68.2, 0], [-58, 68.2, 0]];
  wire(part, [90.6, 70.4 - 0.4, 0], e1, 0.03);
  wire(part, [-91.2, 70.4, 0], e2, 0.03);
  const sag = (t: number) => mix(e1[1], e2[1], t) - 5 * t * (1 - t);
  for (const z of [-1.5, 1.5]) for (const [t, u] of pairs(steps(14))) wire(part, [mix(e1[0], e2[0], t), sag(t), z], [mix(e1[0], e2[0], u), sag(u), z], 0.022);
  for (const e of [e1, e2]) part.pipe("planks", [[e[0], e[1], -1.6], [e[0], e[1], 1.6]], 0.06, WOOD, 6);
  const t = (82 - 26) / 140;
  for (const z of [-0.5, 0.5]) wire(part, [26, sag(t), z * 3], [40.6, 32.7, z], 0.022);
  // the cargo boom on the foremast
  part.pipe("house", [[97.8, B + 1.6, 0], [82.4, 41.4, 0]], 0.2, MAST, 10, 0.13);
  wire(part, [82.4, 41.4, 0], [95.6, 46, 0], 0.03);
  wire(part, [82.4, 41.4, 0], [82.8, 34, 0], 0.03);
  part.egg("shell", [82.8, 33.6, 0], [0.2, 0.42, 0.12], DARK, 8, 6);
  // the staffs at the ends, bare
  part.pipe("planks", [[133.4, B, 0], [133.4, B + 4.9, 0]], 0.09, MAST, 8, 0.05);
  part.pipe("planks", [[-133.6, B, 0], [-137.2, B + 6.8, 0]], 0.1, MAST, 8, 0.05);
}
