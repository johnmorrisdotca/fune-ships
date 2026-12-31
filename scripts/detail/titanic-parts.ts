// The colours, the heights and the small shapes that the Titanic's parts share.
import { DECKS } from "../../src/model/titanicplan.ts";
import { type Corner, chance, type Finish, linear, type Part, shade, type V3 } from "./kit.ts";

export const HULL = "#22252b";
export const RED = "#6b2a21";
export const WHITE = "#e2e0d8";
export const GOLD = "#c8992f";
export const BUFF = "#c88a4a";
export const TEAK = "#a98a5e";
export const MAST = "#b5763c";
export const WOOD = "#6d4527";
export const DARK = "#26272a";
export const BRASS = "#c79a4a";
export const PROP = "#b98945";
export const ROOF = "#b9b5a6";

export const { shelter: C, line: LINE, bridge: B, promenade: A, boat: BOAT } = DECKS;
/** The tops of the mast heads over the keel, less the ball on each. */
export const TOP = 72.35;
/** Half the width of the two upper decks, 94 ft across. */
export const WIDE = 14.33;
export const SIDES = [1, -1] as const;
export type P2 = readonly [number, number];

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const steps = (n: number, a = 0, b = 1): number[] => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
export const spread = (a: number, b: number, gap: number): number[] => {
  const n = Math.max(1, Math.round((b - a) / gap));
  return steps(n, a, b);
};

/** Joins rows of points into one smooth skin that faces away from `from`. */
export function skin(part: Part, finish: Finish, rows: readonly (readonly V3[])[], colour: (row: number, i: number) => string, from: (p: V3) => V3): void {
  const normal = (r: number, i: number): V3 => {
    const row = rows[r];
    const [a, b] = [row[Math.max(0, i - 1)], row[Math.min(row.length - 1, i + 1)]];
    const [c, d] = [rows[Math.max(0, r - 1)][i], rows[Math.min(rows.length - 1, r + 1)][i]];
    const [u, v] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const p = row[i];
    const o = from(p);
    const way = n[0] * (p[0] - o[0]) + n[1] * (p[1] - o[1]) + n[2] * (p[2] - o[2]) < 0 ? -1 : 1;
    const l = (Math.hypot(n[0], n[1], n[2]) || 1) * way;
    return [n[0] / l, n[1] / l, n[2] / l];
  };
  const normals = rows.map((row, r) => row.map((_, i) => normal(r, i)));
  for (let r = 0; r + 1 < rows.length; r++)
    for (let i = 0; i + 1 < rows[r].length; i++) {
      const c = linear(colour(r, i));
      const at = (q: number, k: number): Corner => ({ p: rows[q][k], n: normals[q][k], c });
      part.tri(finish, at(r, i), at(r, i + 1), at(r + 1, i + 1));
      part.tri(finish, at(r, i), at(r + 1, i + 1), at(r + 1, i));
    }
}

/** An upright house: its outline as [along, across], its walls cut so they follow the sheer, and a roof that overhangs. */
export function house(part: Part, outline: readonly P2[], y0: number, y1: number, o: { wall?: string; roof?: string; eave?: number; thick?: number; finish?: Finish } = {}): void {
  const [mx, mz] = [outline.reduce((s, p) => s + p[0], 0) / outline.length, outline.reduce((s, p) => s + p[1], 0) / outline.length];
  const wall = o.wall ?? WHITE;
  const ring = (points: readonly P2[], low: number, high: number, colour: string, finish: Finish) => {
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      const [dx, dz] = [q[0] - p[0], q[1] - p[1]];
      let out: V3 = [dz, 0, -dx];
      if (out[0] * ((p[0] + q[0]) / 2 - mx) + out[2] * ((p[1] + q[1]) / 2 - mz) < 0) out = [-dz, 0, dx];
      const cuts = Math.max(1, Math.ceil(Math.abs(dx) / 9));
      for (let k = 0; k < cuts; k++) {
        const [a, b] = [k / cuts, (k + 1) / cuts];
        const [e, f] = [[p[0] + dx * a, p[1] + dz * a], [p[0] + dx * b, p[1] + dz * b]];
        part.flat(finish, [[e[0], low, e[1]], [f[0], low, f[1]], [f[0], high, f[1]], [e[0], high, e[1]]], colour, out);
      }
    });
  };
  const cap = (points: readonly P2[], y: number, colour: string, up: number) => {
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      part.flat("house", [[mx, y, mz], [p[0], y, p[1]], [q[0], y, q[1]]], colour, [0, up, 0]);
    });
  };
  ring(outline, y0, y1, wall, o.finish ?? "house");
  const e = o.eave ?? 0.12;
  const grown = outline.map(([x, z]): P2 => {
    const l = Math.hypot(x - mx, z - mz) || 1;
    return [x + Math.sign(x - mx) * e * Math.min(1, Math.abs(x - mx) / l + 0.5), z + Math.sign(z - mz) * e];
  });
  const t = o.thick ?? 0.12;
  ring(grown, y1, y1 + t, shade(wall, 0.94), "house");
  cap(grown, y1 + t, o.roof ?? ROOF, 1);
}
export const box = (x0: number, x1: number, z0: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** A window in an upright wall: a frame, its panes and its bars. `out` is the way the wall faces, as [along, across]. */
export function pane(part: Part, at: V3, out: P2, w: number, h: number, o: { arched?: boolean; frame?: string; lit?: number; bars?: boolean; bronze?: boolean } = {}): void {
  const l = Math.hypot(out[0], out[1]);
  const n: V3 = [out[0] / l, 0, out[1] / l];
  const put = (u: number, v: number, d: number): V3 => [at[0] - n[2] * u + n[0] * d, at[1] + v, at[2] + n[0] * u + n[2] * d];
  const shape = (g: number, d: number): V3[] => {
    const [a, b] = [w / 2 + g, h / 2 + g];
    if (!o.arched) return [put(-a, -b, d), put(a, -b, d), put(a, b, d), put(-a, b, d)];
    return [put(-a, -b, d), put(a, -b, d), ...steps(6, 0, Math.PI).map((q) => put(Math.cos(q) * a, b - a + Math.sin(q) * a, d))];
  };
  const seed = chance(at[0], at[1], at[2]);
  const frame = o.frame ?? (o.bronze ? "#6a4a2a" : shade(WHITE, 0.82));
  part.flat("house", shape(0.07, 0.02), frame, n);
  const lit = seed < (o.lit ?? 0.55);
  part.flat(lit ? "pane-lit" : "pane", shape(0, 0.035), lit ? "#2a313a" : "#1a2129", n);
  if (o.bars) {
    part.flat("house", [put(-0.025, -h / 2, 0.05), put(0.025, -h / 2, 0.05), put(0.025, h / 2, 0.05), put(-0.025, h / 2, 0.05)], frame, n);
    part.flat("house", [put(-w / 2, h * 0.12, 0.05), put(w / 2, h * 0.12, 0.05), put(w / 2, h * 0.12 + 0.05, 0.05), put(-w / 2, h * 0.12 + 0.05, 0.05)], frame, n);
  }
}
/** Windows along a side wall, one at each place. */
export const along = (part: Part, xs: readonly number[], y: number, z: number, w: number, h: number, o: Parameters<typeof pane>[5] = {}) => {
  for (const x of xs) pane(part, [x, y, z], [0, Math.sign(z)], w, h, o);
};
export const across = (part: Part, x: number, zs: readonly number[], y: number, w: number, h: number, way: number, o: Parameters<typeof pane>[5] = {}) => {
  for (const z of zs) pane(part, [x, y, z], [way, 0], w, h, o);
};
/** Doors, in polished teak with a round light. */
export function door(part: Part, at: V3, out: P2): void {
  const l = Math.hypot(out[0], out[1]);
  const n: V3 = [out[0] / l, 0, out[1] / l];
  const put = (u: number, v: number, d: number): V3 => [at[0] - n[2] * u + n[0] * d, at[1] + v, at[2] + n[0] * u + n[2] * d];
  part.flat("house", [put(-0.45, 0, 0.03), put(0.45, 0, 0.03), put(0.45, 1.95, 0.03), put(-0.45, 1.95, 0.03)], WOOD, n);
  part.disc("pane-lit", put(0, 1.5, 0.045), n, 0.17, "#2a313a", { sides: 8 });
}

/** A deck laid in planks between two places, as wide as `edge` says. */
export function deck(part: Part, y: number, x0: number, x1: number, edge: (x: number) => number, o: { colour?: string; plank?: number; from?: number; under?: boolean } = {}): void {
  const xs = spread(x0, x1, 3.2);
  const wide = o.plank ?? 0.55;
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const [ha, hb] = [edge(a), edge(b)];
    const n = Math.ceil(Math.max(ha, hb) / wide);
    for (let k = -n; k < n; k++) {
      const [z0, z1] = [k * wide, (k + 1) * wide];
      const p = (x: number, z: number, h: number): V3 => [x, y, clamp(z, -h, h)];
      const points = [p(a, z0, ha), p(b, z0, hb), p(b, z1, hb), p(a, z1, ha)];
      if (Math.abs(points[0][2] - points[3][2]) + Math.abs(points[1][2] - points[2][2]) < 0.01) continue;
      part.flat("planks", points, shade(o.colour ?? TEAK, 0.95 + 0.1 * chance(k * 3.1 + 7, Math.floor((i + (k & 1)) / 2), y)), [0, 1, 0]);
    }
    if (o.under) part.flat("house", [[a, y - 0.12, -ha], [b, y - 0.12, -hb], [b, y - 0.12, hb], [a, y - 0.12, ha]], shade(WHITE, 0.8), [0, -1, 0]);
  }
}

/** An open rail along some points: posts, bars and a teak top. */
export function rail(part: Part, points: readonly V3[], o: { high?: number; bars?: number; gap?: number; teak?: boolean } = {}): void {
  const high = o.high ?? 1.07;
  const bars = o.bars ?? 3;
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const long = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const n = Math.max(1, Math.round(long / (o.gap ?? 1.6)));
    const at = (t: number, up: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t) + up, mix(a[2], b[2], t)];
    for (let k = 0; k < n + (i + 2 === points.length ? 1 : 0); k++) part.pipe("house", [at(k / n, 0), at(k / n, high)], 0.028, WHITE, 4);
    const side: V3 = [0, 1, 0];
    for (let k = 1; k <= bars; k++) part.pipe("house", [at(0, (high * k) / (bars + 1)), at(1, (high * k) / (bars + 1))], 0.018, WHITE, 3);
    part.beam("house", at(0, high), at(1, high), 0.06, 0.1, side, o.teak ? WOOD : WHITE);
  }
}
/** A solid bulwark with its capping. */
export function bulwark(part: Part, points: readonly V3[], high: number, colour = WHITE, thick = 0.07): void {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const side: V3 = [b[2] - a[2], 0, a[0] - b[0]];
    const up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
    part.beam("house", up(a, high / 2), up(b, high / 2), high, thick, [0, 1, 0], colour);
    part.beam("house", up(a, high), up(b, high), 0.18, 0.06, side, WOOD);
  }
}
export const run = (x0: number, x1: number, y: number, z: (x: number) => number, gap = 5): V3[] => spread(x0, x1, gap).map((x): V3 => [x, y, z(x)]);
export const wire = (part: Part, a: V3, b: V3, r = 0.028, colour = "#3b3a37") => part.pipe("shell", [a, b], r, colour, 3);

/** A cowl ventilator, its mouth turned to face `way`. */
export function cowl(part: Part, x: number, z: number, y: number, tall: number, r: number, way: P2 = [1, 0]): void {
  part.turn("house", { at: [x, z], segs: 10, profile: [[r * 1.15, y], [r * 1.15, y + 0.12], [r, y + 0.14], [r, y + tall]], colour: WHITE });
  const l = Math.hypot(way[0], way[1]);
  const [dx, dz] = [way[0] / l, way[1] / l];
  const at = (d: number, h: number): V3 => [x + dx * d * r, y + tall + h * r, z + dz * d * r];
  part.pipe("house", [at(0, 0), at(0.12, 0.75), at(0.75, 1.25)], r, WHITE, 10, r * 1.35);
  part.pipe("house", [at(0.75, 1.25), at(1.5, 1.3)], r * 1.35, WHITE, 10, r * 1.65);
  part.disc("soot", at(1.52, 1.3), [dx, 0.05, dz], r * 1.5, "#5b2a20", { sides: 10 });
}
/** A round fan housing and its trunk, of the kind that aired the boiler rooms. */
export function fan(part: Part, x: number, z: number, y: number, r = 0.75, tall = 1.5): void {
  part.turn("house", { at: [x, z], segs: 14, profile: [[r * 0.8, y], [r * 0.8, y + tall * 0.55], [r, y + tall * 0.6], [r, y + tall], [r * 0.55, y + tall * 1.18], [0.01, y + tall * 1.2]], colour: WHITE });
  part.turn("soot", { at: [x, z], segs: 14, profile: [[r * 0.81, y + tall * 0.36], [r * 0.81, y + tall * 0.52]], colour: "#3a3b3d" });
}
/** A bench on the open deck. */
export function bench(part: Part, x: number, y: number, z: number, long = 2): void {
  const way = Math.sign(z) || 1;
  part.beam("planks", [x - long / 2, y + 0.42, z], [x + long / 2, y + 0.42, z], 0.45, 0.06, [0, 0, 1], WOOD);
  part.beam("planks", [x - long / 2, y + 0.75, z - way * 0.26], [x + long / 2, y + 0.75, z - way * 0.26], 0.42, 0.05, [0, 1, 0], WOOD);
  for (const e of SIDES) part.beam("shell", [x + e * long * 0.42, y, z], [x + e * long * 0.42, y + 0.42, z], 0.4, 0.06, [0, 0, 1], DARK);
}
export const bollard = (part: Part, x: number, y: number, z: number, r = 0.22) => {
  part.beam("shell", [x - r * 3, y + 0.06, z], [x + r * 3, y + 0.06, z], r * 2.6, 0.12, [0, 0, 1], DARK);
  for (const e of SIDES) part.turn("shell", { at: [x + e * r * 1.8, z], segs: 10, profile: [[r, y], [r * 0.9, y + 0.62], [r * 1.2, y + 0.66], [r * 1.2, y + 0.74], [0.01, y + 0.78]], colour: DARK });
};
export const capstan = (part: Part, x: number, y: number, z: number, r = 0.42) => {
  part.turn("shell", { at: [x, z], segs: 16, profile: [[r * 1.5, y], [r * 1.5, y + 0.12], [r * 1.05, y + 0.18], [r * 0.72, y + 0.55], [r * 0.9, y + 0.86], [r * 1.15, y + 0.92], [r * 1.15, y + 1.05], [0.01, y + 1.12]], colour: DARK });
  part.turn("bronze", { at: [x, z], segs: 12, profile: [[r * 0.5, y + 1.09], [r * 0.4, y + 1.16], [0.01, y + 1.17]], colour: BRASS });
};
