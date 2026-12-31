// The shapes the liners are made of. Metres: x = 0 is the middle of the ship and +x the bow, y = 0 the keel and +y up, +z starboard. Pure: no three.js, no clock and no unseeded chance, so a ship is the same every time.
import type { Mat } from "./materials.ts";

export type V3 = readonly [number, number, number];
export type P2 = readonly [number, number];
export const TAU = Math.PI * 2;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const steps = (n: number, a = 0, b = 1): number[] => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** A seeded run of numbers from 0 to 1. */
export function rng(seed: number) {
  let s = seed >>> 0;
  const next = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { next, range: (a: number, b: number) => a + (b - a) * next(), chance: (p: number) => next() < p, pick: <T>(l: readonly T[]): T => l[Math.floor(next() * l.length)] };
}

/** A smooth line through points, in steps of about `step` metres. */
export function spline(pts: readonly V3[], step = 1.5, closed = false): V3[] {
  const n = pts.length, out: V3[] = [];
  const at = (i: number) => (closed ? pts[((i % n) + n) % n] : pts[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = Math.max(1, Math.round(Math.hypot(...sub(c, b)) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)) as unknown as V3);
    }
  }
  out.push(closed ? out[0] : pts[n - 1]);
  return out;
}
/** Turns going down round an upright line. */
export const helix = (x: number, z: number, r: number, y0: number, y1: number, turns: number, from = 0, n = 14, squash = 1): V3[] => steps(Math.ceil(Math.abs(turns) * n)).map((t) => { const q = from + t * turns * TAU; return [x + Math.cos(q) * r, mix(y0, y1, t), z + Math.sin(q) * r * squash]; });
export const oval = (x: number, z: number, a: number, b: number, n = 24, p = 2): P2[] => Array.from({ length: n }, (_, i) => { const q = (i / n) * TAU, [c, s] = [Math.cos(q), Math.sin(q)]; return [x + Math.sign(c) * Math.abs(c) ** (2 / p) * a, z + Math.sign(s) * Math.abs(s) ** (2 / p) * b]; });
export const rect = (x0: number, x1: number, z0: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/**
 * The triangles of one material: points and normals as x, y, z, and the corners of each triangle.
 *
 * @example
 * ```ts
 * import { type Bucket, liner } from "@johnmorrisdotca/fune-ships/liners";
 *
 * const parts: Bucket[] = [...liner("msc-euribia", "coarse").buckets.values()];
 * console.log(parts[0].i.length / 3); // triangles of the first material
 * ```
 */
export interface Bucket { p: number[]; n: number[]; i: number[] }
type Paint = Mat | ((row: number, i: number) => Mat | null);

/**
 * A liner as triangles: `buckets` has them by material, and `triangles` is how many there are.
 *
 * @param fine - whether the small things are built too
 * @param leave - the names of the parts that are left out
 * @example
 * ```ts
 * import { liner, type Mesh } from "@johnmorrisdotca/fune-ships/liners";
 *
 * const ship: Mesh = liner("msc-euribia", "coarse");
 * console.log(ship.triangles);
 * ```
 */
export class Mesh {
  readonly buckets = new Map<Mat, Bucket>();
  /** The fine level has rails, furniture and people; the coarse one is for a distance. */
  readonly fine: boolean;
  private flip = false;
  /** The part of the ship that is being drawn, and the parts that are left out: a scene can put its own pool in the place of one. */
  part = "";
  /** How many ribbons the hull has: each lies a little over the one before it. */
  layers = 0;
  /** Where people stand, when "people" is left out so that a scene can put moving ones there. */
  readonly people: { x: number; y: number; z: number; child: boolean }[] = [];
  get side() { return this.flip ? -1 : 1; }
  readonly leave: ReadonlySet<string>;
  constructor(fine = true, leave: readonly string[] = []) { this.fine = fine; this.leave = new Set(leave); }
  /** Runs something for the starboard side, then again mirrored for the port side. */
  both(make: (side: 1 | -1) => void) { const was = this.flip; make(1); this.flip = !was; make(-1); this.flip = was; }

  private put(mat: Mat, pts: readonly V3[], ns: readonly V3[], tris: readonly number[]) {
    if (this.leave.has(this.part)) return;
    let b = this.buckets.get(mat);
    if (!b) { b = { p: [], n: [], i: [] }; this.buckets.set(mat, b); }
    const base = b.p.length / 3, f = this.flip ? -1 : 1;
    for (let k = 0; k < pts.length; k++) { b.p.push(pts[k][0], pts[k][1], pts[k][2] * f); b.n.push(ns[k][0], ns[k][1], ns[k][2] * f); }
    for (let k = 0; k < tris.length; k += 3) b.i.push(base + tris[k], base + tris[k + (f > 0 ? 1 : 2)], base + tris[k + (f > 0 ? 2 : 1)]);
  }
  /** A flat four-cornered face, turned to face `out` (a direction) when it is given. */
  quad(mat: Mat, a: V3, b: V3, c: V3, d: V3, out?: V3) {
    let n = unit(cross(sub(c, a), sub(d, b)));
    const turn = out && dot(n, out) < 0;
    if (turn) n = [-n[0], -n[1], -n[2]];
    this.put(mat, turn ? [d, c, b, a] : [a, b, c, d], [n, n, n, n], [0, 1, 2, 0, 2, 3]);
  }
  /** The same face seen from both sides. */
  pane(mat: Mat, a: V3, b: V3, c: V3, d: V3) { this.quad(mat, a, b, c, d); this.quad(mat, d, c, b, a); }
  /** A box between limits; `under` draws its bottom too, `top` paints its top. */
  box(mat: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { top?: Mat; under?: boolean } = {}) { this.prism(mat, rect(x0, x1, z0, z1), y0, y1, o); }
  /** A box `l` long, `h` high and `w` wide standing at a point and turned by `yaw`. */
  block(mat: Mat, x: number, y: number, z: number, l: number, h: number, w: number, yaw = 0, o: { top?: Mat; under?: boolean } = {}) {
    const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
    this.prism(mat, rect(-l / 2, l / 2, -w / 2, w / 2).map(([a, b]): P2 => [x + a * c - b * s, z + a * s + b * c]), y, y + h, o);
  }
  /** An upright prism over an outline that can be seen whole from its middle. `taper` draws the top in towards it. */
  prism(mat: Mat, line: readonly P2[], y0: number, y1: number, o: { top?: Mat; under?: boolean; open?: boolean; taper?: number; soft?: boolean } = {}) {
    const n = line.length;
    const mid: P2 = [line.reduce((s, p) => s + p[0], 0) / n, line.reduce((s, p) => s + p[1], 0) / n];
    const k = o.taper ?? 1, up = line.map(([x, z]): P2 => [mix(mid[0], x, k), mix(mid[1], z, k)]);
    const norms = line.map(([x, z], i): V3 => { const [a, b] = [line[(i + n - 1) % n], line[(i + 1) % n]]; const v = unit([b[1] - a[1], 0, a[0] - b[0]]); return dot(v, [x - mid[0], 0, z - mid[1]]) < 0 ? [-v[0], 0, -v[2]] : v; });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, [a, b, c, d]: V3[] = [[line[i][0], y0, line[i][1]], [line[j][0], y0, line[j][1]], [up[j][0], y1, up[j][1]], [up[i][0], y1, up[i][1]]];
      const out: V3 = [(a[0] + b[0]) / 2 - mid[0], 0, (a[2] + b[2]) / 2 - mid[1]];
      if (o.soft) this.soft(mat, [a, b, c, d], [norms[i], norms[j], norms[j], norms[i]]); else this.quad(mat, a, b, c, d, out);
    }
    if (!o.open) this.fan(o.top ?? mat, up, y1, 1);
    if (o.under) this.fan(mat, line, y0, -1);
  }
  private soft(mat: Mat, p: V3[], n: V3[]) {
    const f = cross(sub(p[2], p[0]), sub(p[3], p[1]));
    if (dot(f, n[0]) + dot(f, n[2]) < 0) { p.reverse(); n.reverse(); }
    this.put(mat, p, n, [0, 1, 2, 0, 2, 3]);
  }
  /** A flat floor over an outline that can be seen whole from its middle. */
  fan(mat: Mat, line: readonly P2[], y: number, way: 1 | -1 = 1) {
    const n = line.length, pts = line.map(([x, z]): V3 => [x, y, z]);
    let area = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += line[i][0] * line[j][1] - line[j][0] * line[i][1]; }
    const mid: V3 = [line.reduce((s, p) => s + p[0], 0) / n, y, line.reduce((s, p) => s + p[1], 0) / n];
    const turn = area * way > 0, tris: number[] = [];
    if (n === 4) tris.push(...(turn ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3])); else { pts.push(mid); for (let i = 0; i < n; i++) { const j = (i + 1) % n; tris.push(n, turn ? j : i, turn ? i : j); } }
    this.put(mat, pts, pts.map((): V3 => [0, way, 0]), tris);
  }
  /** Rows of points joined into one skin, softly lit, facing away from `from`. */
  sheet(paint: Paint, rows: readonly (readonly V3[])[], from: V3 | ((p: V3) => V3), flat = false) {
    const R = rows.length, C = rows[0].length, src = typeof from === "function" ? from : () => from;
    const normal = (r: number, i: number): V3 => {
      const wrap = Math.hypot(...sub(rows[r][0], rows[r][C - 1])) < 1e-6;
      const L = i > 0 ? rows[r][i - 1] : wrap ? rows[r][C - 2] : rows[r][i], Q = i < C - 1 ? rows[r][i + 1] : wrap ? rows[r][1] : rows[r][i];
      let n = cross(sub(rows[Math.min(R - 1, r + 1)][i], rows[Math.max(0, r - 1)][i]), sub(Q, L));
      if (Math.hypot(...n) < 1e-9) n = sub(rows[r][i], src(rows[r][i]));
      n = unit(n); return dot(n, sub(rows[r][i], src(rows[r][i]))) < 0 ? [-n[0], -n[1], -n[2]] : n;
    };
    const ns = flat ? [] : rows.map((row, r) => row.map((_, i) => normal(r, i)));
    for (let r = 0; r + 1 < R; r++) for (let i = 0; i + 1 < C; i++) {
      const mat = typeof paint === "string" ? paint : paint(r, i);
      if (!mat) continue;
      const p: V3[] = [rows[r][i], rows[r][i + 1], rows[r + 1][i + 1], rows[r + 1][i]];
      if (flat) { const m: V3 = [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k] + p[3][k]) / 4) as unknown as V3; this.quad(mat, p[0], p[1], p[2], p[3], sub(m, src(m))); }
      else this.soft(mat, p, [ns[r][i], ns[r][i + 1], ns[r + 1][i + 1], ns[r + 1][i]]);
    }
  }
  /** An outline [side, up] carried along a path. `round` lights it softly; `roll` leans it, in radians, along the way. */
  sweep(mat: Paint, path: readonly V3[], shape: readonly P2[], o: { round?: boolean; closed?: boolean; roll?: (t: number) => number } = {}) {
    if (!this.fine && path.length > 8) { const all = path, own = mat; path = all.filter((_, i) => i % 2 === 0 || i === all.length - 1); if (typeof own === "function") mat = (i, k) => own(i * 2, k); }
    let side: V3 = [0, 0, 1];
    const rows = path.map((p, i): V3[] => {
      const t = unit(sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]));
      const flat = Math.hypot(t[0], t[2]);
      if (flat > 0.12) side = [-t[2] / flat, 0, t[0] / flat]; else side = unit(sub(side, [t[0] * dot(side, t), t[1] * dot(side, t), t[2] * dot(side, t)]));
      const up = cross(side, t), a = o.roll?.(i / (path.length - 1)) ?? 0, [c, s] = [Math.cos(a), Math.sin(a)];
      return shape.map(([u, v]) => add(add(p, side, u * c - v * s), up, u * s + v * c));
    });
    const line = o.closed === false ? rows : rows.map((r) => [...r, r[0]]);
    const centre = (r: number): V3 => path[r];
    for (let r = 0; r + 1 < line.length; r++) this.sheetRow(mat, line, r, centre, o.round ?? false);
  }
  private sheetRow(paint: Paint, rows: V3[][], r: number, centre: (r: number) => V3, round: boolean) {
    for (let i = 0; i + 1 < rows[r].length; i++) {
      const mat = typeof paint === "string" ? paint : paint(r, i);
      if (!mat) continue;
      const [a, b, c, d] = [rows[r][i], rows[r][i + 1], rows[r + 1][i + 1], rows[r + 1][i]];
      const [p, q] = [centre(r), centre(r + 1)];
      if (round) this.soft(mat, [a, b, c, d], [unit(sub(a, p)), unit(sub(b, p)), unit(sub(c, q)), unit(sub(d, q))]);
      else this.quad(mat, a, b, c, d, sub([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]));
    }
  }
  tube(mat: Paint, path: readonly V3[], r: number, sides = 8) { this.sweep(mat, path, Array.from({ length: sides }, (_, i): P2 => [Math.cos((i / sides) * TAU) * r, Math.sin((i / sides) * TAU) * r]), { round: true }); }
  /** A straight strut. */
  rod(mat: Mat, a: V3, b: V3, r = 0.12, sides = 4) { if (!this.fine) { if (r < 0.1) return; sides = Math.min(sides, 4); } this.tube(mat, [a, b], r, sides); }
  /** A body turned round an upright line, its profile [radius, y] going up the outside. */
  turn(mat: Mat, x: number, z: number, profile: readonly P2[], segs = 16, lean: P2 = [0, 0]) {
    if (!this.fine) segs = Math.max(6, Math.ceil(segs * 0.55));
    const y0 = profile[0][1];
    const at = ([r, y]: P2, q: number): V3 => [x + Math.cos(q) * r + lean[0] * (y - y0), y, z + Math.sin(q) * r + lean[1] * (y - y0)];
    const slope = profile.slice(1).map((b, i): P2 => { const a = profile[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
    for (let k = 0; k + 1 < profile.length; k++) {
      const own = slope[k], join = (o?: P2): P2 => (o && o[0] * own[0] + o[1] * own[1] > 0.7 ? [(own[0] + o[0]) / 2, (own[1] + o[1]) / 2] : own);
      const [lo, hi] = [join(slope[k - 1]), join(slope[k + 1])];
      for (let i = 0; i < segs; i++) {
        const [q, w] = [(i / segs) * TAU, ((i + 1) / segs) * TAU], n = (s: P2, a: number) => unit([Math.cos(a) * s[0], s[1], Math.sin(a) * s[0]]);
        this.soft(mat, [at(profile[k], q), at(profile[k], w), at(profile[k + 1], w), at(profile[k + 1], q)], [n(lo, q), n(lo, w), n(hi, w), n(hi, q)]);
      }
    }
  }
  drum(mat: Mat, x: number, z: number, r: number, y0: number, y1: number, segs = 14) { this.turn(mat, x, z, [[r, y0], [r, y1], [0, y1]], segs); }
  ball(mat: Mat, x: number, y: number, z: number, r: number, segs = 14) { const n = this.fine ? Math.max(5, segs >> 1) : 4; this.turn(mat, x, z, steps(n, -Math.PI / 2, Math.PI / 2).map((a): P2 => [Math.max(0, Math.cos(a) * r), y + Math.sin(a) * r]), segs); }
  get triangles() { let n = 0; for (const b of this.buckets.values()) n += b.i.length / 3; return n; }
}
