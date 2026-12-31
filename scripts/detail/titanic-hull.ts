// The Titanic's hull, stern and screws.
import { half, PAINT, PORTHOLES, shell, unlift } from "../../src/model/titanicplan.ts";
import { chance, type Finish, type Part, shade, type V3 } from "./kit.ts";
import { B, HULL, C, GOLD, LINE, type P2, PROP, RED, SIDES, WHITE, WOOD, clamp, mix, pane, skin, spread, steps } from "./titanic-parts.ts";
import { pairs } from "./titanic-decks.ts";

export function hull(part: Part): void {
  const us = [0, 0.0004, 0.001, 0.002, 0.0035, 0.0055, 0.008, 0.011, 0.015, 0.02, 0.026, ...steps(86, 0.034, 0.97), 0.978, 0.985, 0.991, 0.996, 1];
  const levels = [0, 0.12, 0.25, 0.5, 0.75, 1.1, 1.5, 2, 2.6, 3.2, 3.8, 5, 6.4, 7.6, 8.86, 10, PAINT, 12.1, 13.9, 15.4, 16.64, 17.6, 18.7, 19.84, LINE - 0.14, LINE];
  const place = (u: number, y: number, s: number): V3 => {
    const [x, z] = shell(u, y);
    return [x, y, s * Math.max(0.02, z)];
  };
  for (const s of SIDES) {
    const rows = levels.map((y) => us.map((u) => place(u, y, s)));
    const paint = (r: number, i: number) => {
      const strake = Math.floor(r / 1.01);
      const tone = 0.94 + 0.13 * chance(Math.floor((i + (strake % 2) * 1.5) / 3), strake, s);
      const y = (levels[r] + levels[r + 1]) / 2;
      return y > LINE - 0.14 ? GOLD : shade(y < PAINT ? RED : HULL, tone);
    };
    const inside = ([x, y]: V3): V3 => [clamp(x, -112, 95), Math.max(y, 5) + (y > 16 && x < -118 ? 6 : 0), 0];
    // under the line, the counter faces down: turn it away from a point above it
    skin(part, "shell", rows, paint, inside);
    // the white band over the gold line: the poop, the long bridge deck and the forecastle, each cut away in a curve at the wells
    const band = (from: number, to: number, a: number, b: number) => {
      const xs = spread(from, to, 2.6);
      const top = (x: number) => {
        const cut = (e: number, way: number) => {
          const d = way * (x - e);
          return d < 0 ? 0 : d > 3.2 ? 1 : 1 - Math.sqrt(1 - (d / 3.2) ** 2);
        };
        return LINE + (B - LINE) * Math.min(a ? cut(from, 1) : 1, b ? cut(to, -1) : 1);
      };
      const fine = [...new Set([...xs, ...(a ? steps(8, from, from + 3.2) : []), ...(b ? steps(8, to - 3.2, to) : [])])].sort((p, q) => p - q);
      const wall = [0, 0.5, 1].map((t) => fine.map((x): V3 => {
        const y = mix(LINE, top(x), t);
        return [x, y, s * half(x, y)];
      }));
      skin(part, "house", wall, () => WHITE, ([x, y]) => [clamp(x, -110, 95), y, 0]);
      const inner = [0, 1].map((t) => fine.map((x): V3 => {
        const y = mix(LINE - 0.2, top(x), t);
        return [x, y, s * (half(x, y) - 0.08)];
      }));
      skin(part, "house", inner, () => shade(WHITE, 0.9), ([x, y, z]) => [x, y, z * 3]);
    };
    // the ends go right round, so they follow the shell and not a place along it
    const round = (u0: number, u1: number) => {
      const list = us.filter((u) => u >= u0 && u <= u1);
      const rowsUp = [LINE, (LINE + B) / 2, B, B + 0.12].map((y) => list.map((u) => place(u, Math.min(y, B), s)).map((p): V3 => [p[0], y, p[2]]));
      skin(part, "house", rowsUp, () => WHITE, ([x]) => [clamp(x, -112, 95), LINE + 0.6, 0]);
    };
    round(0, 0.075);
    round(0.93, 1);
    const [stern, stem] = [shell(us.filter((u) => u <= 0.075).slice(-1)[0], B)[0], shell(us.filter((u) => u >= 0.93)[0], B)[0]];
    band(stern, -98.6, 0, 1);
    band(-89, 82.6, 1, 1);
    band(90.6, stem, 1, 0);
    // the wells have a bulwark to the line, seen from inside
    for (const [a, b] of [[-102.5, -85], [79, 95]] as const) {
      const xs = spread(a, b, 3);
      skin(part, "house", [C, LINE].map((y) => xs.map((x): V3 => [x, y, s * (half(x, y) - 0.1)])), () => shade(WHITE, 0.9), ([x, y, z]) => [x, y, z * 3]);
      part.beam("house", [a + 2, LINE, s * (half(a + 2, LINE) - 0.05)], [b - 2, LINE, s * (half(b - 2, LINE) - 0.05)], 0.2, 0.06, [0, 0, 1], WOOD);
    }
    // the bilge keel, 25 inches deep for about 300 feet
    const bilge = spread(-46, 45, 5);
    for (let i = 0; i + 1 < bilge.length; i++) {
      const p = (x: number, o: number): V3 => [x, 1.75 - o * 0.72, s * (half(x, 1.75) + o * 0.7)];
      for (const f of SIDES) part.flat("shell", [p(bilge[i], 0), p(bilge[i + 1], 0), p(bilge[i + 1], 0.63 / 0.99), p(bilge[i], 0.63 / 0.99)], shade(RED, 0.9), [0, f, s * f * 0.7]);
    }
    portholes(part, s);
  }
  // the round of the counter, closed across the middle line
  const close = (finish: Finish, ys: readonly number[], colour: (y: number) => string) => {
    for (const [a, b] of pairs(ys)) part.flat(finish, [place(0, a, -1), place(0, a, 1), place(0, b, 1), place(0, b, -1)], colour((a + b) / 2), [-1, a < 20.5 ? -0.5 : 0, 0]);
  };
  close("shell", levels, (y) => (y > LINE - 0.14 ? GOLD : y < PAINT ? RED : HULL));
  close("house", [LINE, B], () => WHITE);
  // the stem bar, and the keel plate
  for (let i = 3; i + 1 < levels.length; i++) {
    const [a, b] = [shell(1, levels[i]), shell(1, levels[i + 1])];
    part.beam("shell", [a[0] - 0.05, levels[i], 0], [b[0] - 0.05, levels[i + 1], 0], 0.3, 0.28, [1, 0, 0], levels[i] < PAINT - 0.01 ? RED : HULL);
  }
  part.beam("house", [134.12, LINE, 0], [134.36, B + 0.5, 0], 0.4, 0.42, [1, 0, 0], WHITE);
  part.beam("shell", [-118, 0.02, 0], [107, 0.02, 0], 0.5, 0.08, [0, 0, 1], shade(RED, 0.85));
}

function portholes(part: Part, s: number): void {
  const glass = (x: number, y: number, r: number, i: number) => {
    const e = 0.5;
    const [z, dx, dy] = [half(x, y), half(x + e, y) - half(x - e, y), half(x, y + e) - half(x, y - e)];
    const n: V3 = [-dx, -dy, s * 2 * e];
    const l = Math.hypot(...n);
    const at = (d: number): V3 => [x + (n[0] / l) * d, y + (n[1] / l) * d, s * z + (n[2] / l) * d];
    const white = y > LINE;
    part.disc("house", at(0.05), n, r * 1.32, white ? shade(WHITE, 0.72) : "#6d6a60", { sides: 10, inner: r * 0.95 });
    const lit = chance(i, y, s) < 0.62;
    part.disc(lit ? "pane-lit" : "pane", at(0.035), n, r, lit ? "#3a434c" : "#1d242b", { sides: 10 });
  };
  for (const [y, xs] of PORTHOLES) for (const [i, x] of xs.entries()) glass(x, unlift(x, y), y > LINE && x > -70 && x < 80 ? 0.27 : 0.19, i);
  // the square lights of the second class library's promenade, on the shelter deck aft
  const wide = (x: number, y: number, w: number, h: number, o: Parameters<typeof pane>[5] = {}) => {
    const dx = half(x + 0.5, y) - half(x - 0.5, y);
    pane(part, [x, y, s * (half(x, y) + 0.03)], [-dx, s], w, h, o);
  };
  for (const x of [-84.5, -83.2, -81.8, -80.4, -79, -77.7, -76.4, -75.1, -68.6, -67.3, -66.1]) wide(x, 21.98, 0.85, 0.75);
  // the gangway and coaling doors, plated over and only their seams to see
  for (const [x, y, w, h] of [[-73.2, 21, 1.35, 1.95], [-71.2, 21, 1.35, 1.95], [-77.4, 15.4, 1.2, 1.8], [-67.9, 15.4, 1.3, 1.85], [-10.8, 15.4, 0.75, 1.9], [34.4, 15.4, 0.75, 1.8], [41.8, 18.9, 1.4, 1.6], [44.9, 18.9, 1.4, 1.6], [80.9, 15.4, 1.3, 1.8]] as const) {
    const seam = (x0: number, y0: number, x1: number, y1: number) => {
      const at = (px: number, py: number): V3 => [px, py, s * (half(px, py) + 0.03)];
      part.beam("shell", at(x0, y0), at(x1, y1), 0.06, 0.04, [0, 0, 1], y > 20 ? "#77766f" : "#4a4d54");
    };
    seam(x - w / 2, y - h / 2, x + w / 2, y - h / 2);
    seam(x - w / 2, y + h / 2, x + w / 2, y + h / 2);
    seam(x - w / 2, y - h / 2, x - w / 2, y + h / 2);
    seam(x + w / 2, y - h / 2, x + w / 2, y + h / 2);
  }
  // the bower anchor in its hawse pipe
  const [ax, ay] = [126.6, 18.6];
  const az = half(ax, ay);
  const slope = (half(ax + 1, ay) - half(ax - 1, ay)) / 2;
  const on = (dx: number, dy: number, d: number): V3 => [ax + dx + slope * -d, ay + dy, s * (az + slope * dx + d)];
  part.disc("shell", on(0, 0.3, 0.05), [-slope, 0, s], 0.95, "#0c0d0f", { sides: 14 });
  part.disc("shell", on(0, 0.3, 0.07), [-slope, 0, s], 1.12, "#3a3c42", { sides: 14, inner: 0.92 });
  part.beam("shell", on(0, 0.75, 0.1), on(0, -0.75, 0.42), 0.34, 0.34, [1, 0, 0], "#2c2e33");
  part.beam("shell", on(-0.95, -0.8, 0.42), on(0.95, -0.8, 0.42), 0.62, 0.5, [0, 1, 0], "#2c2e33");
  for (const e of SIDES) part.beam("shell", on(e * 0.85, -0.85, 0.5), on(e * 0.72, 0.62, 0.52), 0.5, 0.2, [1, 0, 0], "#2c2e33", 0.35);
}

// ---- under the stern ------------------------------------------------------------------------------------------------------------

function blade(part: Part, hub: V3, angle: number, r0: number, r1: number, wide: number, hand: number): void {
  const [ca, sa] = [Math.cos(angle), Math.sin(angle)];
  const place = (r: number, w: number, d: number): V3 => {
    const pitch = Math.atan2(0.62 * r1, Math.max(r, 0.3) * 1.35);
    const [x, t] = [d * Math.cos(pitch) * 1 + w * Math.sin(pitch) - (r / r1) * 0.35, (w * Math.cos(pitch) - d * Math.sin(pitch)) * hand];
    return [hub[0] + x, hub[1] + r * ca - t * sa, hub[2] + r * sa + t * ca];
  };
  const rows = steps(8, r0, r1).map((r) => {
    const t = (r - r0) / (r1 - r0);
    const w = wide * (t < 0.55 ? mix(0.36, 1, Math.sin((t / 0.55) * (Math.PI / 2))) : Math.sqrt(Math.max(0.0004, 1 - ((t - 0.55) / 0.45) ** 2.2)));
    return { r, w, d: mix(0.13, 0.02, t) };
  });
  for (const f of SIDES) skin(part, "bronze", rows.map(({ r, w, d }) => steps(6, -1, 1).map((k) => place(r, (k * w) / 2, f * d * (1 - k * k)))), () => PROP, (p) => {
    const at = place(Math.hypot(p[1] - hub[1], p[2] - hub[2]), 0, -f * 2);
    return at;
  });
}
function screw(part: Part, x: number, y: number, z: number, r: number, hand: number, turn: number): void {
  const hub = r * 0.2;
  part.pipe("bronze", [[x + 0.75, y, z], [x - 0.35, y, z]], hub, PROP, 16, hub * 0.92);
  part.pipe("bronze", [[x - 0.35, y, z], [x - 0.8, y, z], [x - 1.15, y, z]], hub * 0.92, PROP, 16, hub * 0.2);
  for (let k = 0; k < 3; k++) blade(part, [x + 0.15, y, z], turn + (k / 3) * 2 * Math.PI, hub * 0.8, r, r * 0.62, hand);
}

export function stern(part: Part): void {
  // the stern post, the shoe under the centre screw, and the rudder hung on them
  part.beam("shell", [-124.85, 0.1, 0], [-124.85, 9.6, 0], 0.55, 0.5, [1, 0, 0], RED);
  part.beam("shell", [-124.9, 9.5, 0], [-124.9, 17.9, 0], 0.5, 0.46, [1, 0, 0], HULL);
  part.beam("shell", [-117.5, 0.22, 0], [-125, 0.32, 0], 0.5, 0.5, [0, 1, 0], RED);
  const edge: P2[] = [[-125.35, 0.35], [-126.6, 0.75], [-128.2, 1.75], [-129.4, 3.4], [-130.05, 5.6], [-130.05, 7.8], [-129.6, 9.7], [-128.9, 11.3], [-127.9, 13.3], [-126.9, 15.6], [-126.35, 17.6]];
  for (const s of SIDES) {
    const rows = [0, 0.35, 0.7, 1].map((t) => edge.map(([x, y]): V3 => [mix(-124.95, x, t), y, s * mix(0.24, 0.06, t)]));
    skin(part, "shell", rows, (_, i) => shade(edge[i][1] < PAINT ? RED : HULL, 0.95 + 0.08 * chance(i, 3)), ([x, y]) => [x, y, 0]);
    for (const y of [2.2, 4.6, 7, 9.4, 11.8, 14.2]) {
      const far = edge.reduce((best, p) => (Math.abs(p[1] - y) < Math.abs(best[1] - y) ? p : best))[0];
      part.beam("shell", [-124.7, y, s * 0.22], [far + 0.5, y, s * 0.1], 0.3, 0.14, [0, 1, 0], y < PAINT ? shade(RED, 0.85) : HULL, 0.5);
      part.pipe("shell", [[-125.1, y - 0.35, 0], [-125.1, y + 0.35, 0]], 0.33, y < PAINT ? shade(RED, 0.85) : HULL, 10);
    }
  }
  part.flat("shell", [[-124.95, 0.35, 0.24], [-124.95, 0.35, -0.24], [-126.6, 0.75, 0]], RED, [0, -1, 0]);
  // the centre shaft's boss, and the bossings that carry the wing shafts out from the hull, 39 ft apart
  part.pipe("shell", [[-116, 3.7, 0], [-119.4, 3.7, 0], [-121.3, 3.7, 0]], 1, RED, 16, 0.62);
  screw(part, -122.35, 3.7, 0, 2.59, -1, 0.35);
  for (const s of SIDES) {
    const z = s * 5.94;
    part.pipe("shell", [[-93, 3.7, s * 5.7], [-104, 3.7, z], [-113.7, 3.7, z]], 0.95, RED, 16, 0.74);
    const root = (x: number) => half(x, 4.2) - 0.25;
    const xs = [-94, -97, -100, -103, -106, -109, -112.4];
    for (const f of SIDES) {
      const rows = [0, 0.25, 0.5, 0.75, 1].map((t) => xs.map((x, i): V3 => {
        const thick = mix(mix(1.1, 0.62, t), 0.12, Math.max(0, (i - 5) * 0.9));
        return [x - (i === 6 ? t * 0.6 : 0), 3.7 + (1 - t) * 0.9 + f * thick, s * mix(Math.min(5.9, root(x)), 5.9, t)];
      }));
      skin(part, "shell", rows, () => shade(RED, 0.98), ([x, y, q]) => [x, y - f * 3, q]);
    }
    screw(part, -115.1, 3.7, z, 3.58, s, 0.2 + s * 0.4);
  }
}
