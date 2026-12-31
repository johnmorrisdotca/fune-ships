// The parts every liner has under its open decks: the hull, the rows of cabins, the bridge and the lifeboats.

import { clamp, type Mesh, mix, type P2, type rng, smooth, steps, type V3 } from "./kit.ts";
import type { Mat } from "./materials.ts";

type Rng = ReturnType<typeof rng>;
export interface Hull {
  length: number; beam: number; draught: number;
  /** The height of the hull's edge over the keel at `x`. */
  top: (x: number) => number;
  /** How far the stem leans forward from the water to the edge, and how far from the bow it starts to narrow at the edge and at the water. */
  rake: number; entry: readonly [number, number];
  /** How rounded the stern is, seen from above, and how far it leans. */
  stern?: number; counter?: number;
  /** A stern that stands out at the water like the foot of a bath: how far, and how broad its flat is (a share of the beam). */
  lip?: number; flat?: number;
  paint: Mat; boot?: Mat;
}
/** The hull's half width at a height, and where its stem and its stern are there. */
export function hullShape(h: Hull) {
  const [aft, fore, half] = [-h.length / 2, h.length / 2, h.beam / 2];
  const up = (y: number) => clamp((y - h.draught) / (h.top(fore) - h.draught));
  const stem = (y: number) => fore - h.rake * (1 - up(y)) ** 1.15 - (y < h.draught ? 1.5 * smooth(h.draught, 0, y) : 0);
  const back = (y: number) => (h.lip ? aft + h.lip * clamp((y - h.draught - 0.4) / 8) ** 0.8 : aft + (h.counter ?? 3) * (1 - up(y)));
  const wide = (x: number, y: number) => {
    const u = up(y), end = stem(y), from = fore - mix(h.entry[1], h.entry[0], u);
    const t = clamp((x - from) / (end - from));
    const bow = Math.max(0, 1 - t ** (1.7 + 1.1 * u)) ** (0.95 - 0.4 * u);
    const r = h.stern ?? 10, d = clamp((x - back(y)) / r);
    const base = h.flat ?? 0.72, curve = h.lip ? 2.2 : 3, round = base + (1 - base) * (1 - (1 - d) ** curve) ** (1 / curve);
    const bilge = y < 4 ? 0.82 + 0.18 * Math.sqrt(1 - ((4 - y) / 4) ** 2) : 1;
    return half * bow * round * bilge;
  };
  const floor = (x: number) => (h.draught - 1.2) * smooth(aft + h.length * 0.16, aft, x);
  return { aft, fore, half, stem, back, wide, floor };
}
export type Shape = ReturnType<typeof hullShape>;

export function hull(m: Mesh, h: Hull) {
  const s = hullShape(h), wl = h.draught + 0.4, n = m.fine ? 56 : 30;
  const us = [...(h.lip ? steps(m.fine ? 9 : 4).map((t) => 0.06 * t * t) : steps(6, 0, 0.06)), ...steps(n >> 2, 0.06, 0.6).slice(1), ...steps(n >> 1, 0, 1).slice(1).map((t) => 0.6 + 0.4 * (1 - (1 - t) ** 1.6))];
  const [low, high] = [4, m.fine ? 9 : 5];
  const at = (u: number, k: number): V3 => {
    const x0 = mix(s.aft, s.fore, u), base = s.floor(x0), top = h.top(x0);
    const y = k <= low ? mix(base, wl, (k / low) ** 1.3) : mix(wl, top, (k - low) / high);
    const x = mix(s.back(y), s.stem(y), u);
    return [x, y, s.wide(x, y)];
  };
  m.both(() => {
    m.sheet((r) => (r < low ? (h.boot ?? "hull-boot") : h.paint), steps(low + high, 0, low + high).map((k) => us.map((u) => at(u, k))), ([x, y]) => [Math.min(x, s.fore - h.entry[1]) - 2, y, 0]);
    // the bottom, and the flat of the stern
    for (let i = 0; i + 1 < us.length; i++) { const [a, b] = [at(us[i], 0), at(us[i + 1], 0)]; m.quad(h.boot ?? "hull-boot", [a[0], a[1], 0], a, b, [b[0], b[1], 0], [0, -1, 0]); }
    for (let k = 0; k < low + high; k++) { const [a, b] = [at(0, k), at(0, k + 1)]; m.quad(k < low ? (h.boot ?? "hull-boot") : h.paint, a, b, [b[0], b[1], 0], [a[0], a[1], 0], [-1, 0, 0]); }
    // the pods that drive it
    const x = s.aft + h.length * 0.045, pod = Math.max(3.1, h.draught - 6.2);
    m.sweep("hull-boot", steps(6).map((t): V3 => [x - 4 + 9 * t, pod, h.beam * 0.2]), ovalRing(1.3), { round: true });
    m.box("hull-boot", x - 1.5, x + 2, pod + 0.2, s.floor(x) + 1, h.beam * 0.2 - 0.35, h.beam * 0.2 + 0.35);
    for (let i = 0; i < 4; i++) { const q = (i / 4) * Math.PI * 2 + 0.4, [c, d] = [Math.cos(q) * 2.7, Math.sin(q) * 2.7]; m.pane("steel", [x + 5, pod, h.beam * 0.2], [x + 5.3, pod + d - c * 0.3, h.beam * 0.2 + c + d * 0.3], [x + 5, pod + d * 1.1, h.beam * 0.2 + c * 1.1], [x + 4.7, pod + d + c * 0.3, h.beam * 0.2 + c - d * 0.3]); }
  });
  // the bulb under the bow
  const tip = Math.min(s.stem(h.draught * 0.4) + 6, s.fore - 0.2);
  m.sweep("hull-boot", steps(8).map((t): V3 => [tip - 17 + 16 * t, h.draught * 0.42, 0]), ovalRing(1), { round: true });
  m.turn("hull-boot", tip - 1, 0, [[0, h.draught * 0.42 - 1], [1, h.draught * 0.42], [0, h.draught * 0.42 + 1]], 8);
  return s;
}
const ovalRing = (r: number): P2[] => Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * Math.PI * 2) * r, Math.sin((i / 10) * Math.PI * 2) * r * 1.2]);

/** A painted ribbon on the hull between two heights, following its curve. */
export function ribbon(m: Mesh, s: Shape, mat: Mat, x0: number, x1: number, low: (x: number) => number, high: (x: number) => number, lift = 0.07) {
  const xs = steps(Math.max(2, Math.ceil((x1 - x0) / (m.fine ? 2.5 : 6))), x0, x1), rows = m.fine ? 5 : 2; lift += Math.min(0.24, m.layers++ * 0.035);
  m.both(() => m.sheet(mat, steps(rows).map((v) => xs.map((x): V3 => { const y = mix(low(x), Math.max(low(x) + 0.001, high(x)), v), b = s.fore - 70, at = x < b ? x : b + (s.stem(y) - 0.02 - b) * (1 - (1 - (x - b) / 70) ** 1.6); return [at + (at > s.fore - 60 ? lift * 0.6 : 0), y, s.wide(at, y) + lift]; })), ([x, y]) => [Math.min(x, s.fore - 70), y, 0]));
}
/** A row of windows in the hull. */
export function ports(m: Mesh, s: Shape, r: Rng, x0: number, x1: number, y: number, pitch: number, w: number, h: number, lit = 0.35) {
  if (!m.fine) return;
  m.both(() => { for (let x = x0; x <= x1; x += pitch) { const z = (a: number, b: number) => s.wide(a, b) + 0.05; m.quad(r.chance(lit) ? "glass-lit" : "glass", [x, y, z(x, y)], [x + w, y, z(x + w, y)], [x + w, y + h, z(x + w, y + h)], [x, y + h, z(x, y + h)], [0.01, 0, 1]); } });
}
/** A door or a hatch in the hull's side. */
export const hatch = (m: Mesh, s: Shape, x: number, y: number, w: number, h: number, mat: Mat = "dark") => m.both(() => m.quad(mat, [x, y, s.wide(x, y) + 0.22], [x + w, y, s.wide(x + w, y) + 0.22], [x + w, y + h, s.wide(x + w, y + h) + 0.22], [x, y + h, s.wide(x, y + h) + 0.22], [0, 0, 1]));

/** How a side of a deck looks: balconies, a band of dark glass, a white wall with windows, a plain white wall, or nothing. */
export type Side = "balcony" | "band" | "windows" | "wall" | "none";
/** An opening in a deck, down to the one below it: the whole of it is `2 * half` wide. */
export interface Well { x0: number; x1: number; half: number; side?: Side; open?: boolean }
export interface Deck {
  /** Its floor and its ceiling over the keel. */
  y: number; h: number;
  aft: number; fore: number; half: number;
  /** How long its rounded stern and front are, and how square (2 is an ellipse, more is squarer). */
  ra?: number; rf?: number; pa?: number; pf?: number;
  side?: Side; front?: Side; back?: Side;
  /** Bends the side in or out along the ship. */
  bend?: (x: number) => number;
  wells?: readonly Well[];
  floor?: Mat; rail?: Mat; skin?: Mat; glass?: Mat; setback?: number;
  /** Where along the ship a side is something else: dark lift lobbies, for one. */
  breaks?: readonly { x0: number; x1: number; side: Side; skin?: Mat }[];
}
/** The starboard half of a deck's edge, from the middle of its stern to the middle of its front. */
export function edge(d: Deck, n = 10): P2[] {
  const { aft, fore, half } = d, [ra, rf, pa, pf] = [d.ra ?? 4, d.rf ?? 14, d.pa ?? 4, d.pf ?? 2.4];
  const bend = d.bend ?? (() => 0);
  const out: P2[] = [];
  const arc = (end: number, r: number, p: number, way: 1 | -1) => steps(n, 0, Math.PI / 2).map((q): P2 => { const e = 2 / p; return [end + way * r * (1 - Math.cos(q) ** e), half * Math.sin(q) ** e]; });
  const [back, front] = [arc(aft, ra, pa, 1), arc(fore, rf, pf, -1).reverse()];
  out.push(...back);
  const [a, b] = [aft + ra, fore - rf], k = Math.max(1, Math.round((b - a) / (d.bend ? 5 : 40)));
  for (let i = 1; i < k; i++) out.push([mix(a, b, i / k), half]);
  out.push(...front);
  return out.map(([x, z]): P2 => [x, Math.max(0, z + (z / half) * bend(x))]);
}
const halfAt = (line: readonly P2[], x: number) => { let best = 0; for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); if (x >= lo - 1e-6 && x <= hi + 1e-6) best = Math.max(best, hi - lo < 1e-6 ? Math.max(a[1], b[1]) : mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]))); } return best; };
/** A floor with its openings, seen from above or below. */
export function floor(m: Mesh, mat: Mat, line: readonly P2[], y: number, wells: readonly Well[] = [], way: 1 | -1 = 1) {
  const xs = [...new Set([...line.map((p) => p[0]), ...wells.flatMap((w) => [w.x0, w.x1])])].filter((x) => x >= line[0][0] && x <= line[line.length - 1][0]).sort((a, b) => a - b);
  m.both(() => { for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]]; if (b - a < 1e-4) continue;
    const mid = (a + b) / 2, w = wells.reduce((v, q) => (mid > q.x0 && mid < q.x1 ? Math.max(v, q.half) : v), 0);
    const [za, zb] = [halfAt(line, a + 1e-5), halfAt(line, b - 1e-5)];
    if (Math.max(za, zb) > w) m.quad(mat, [a, y, w], [b, y, w], [b, y, Math.max(w, zb)], [a, y, Math.max(w, za)], [0, way, 0]);
  } });
}
/** Points along a line at even steps, with the way the line faces at each: the way is to the starboard of someone walking it. */
function walk(line: readonly P2[], pitch: number) {
  const at = [0]; for (let i = 1; i < line.length; i++) at.push(at[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const long = at[at.length - 1], n = Math.max(1, Math.round(long / pitch));
  const point = (d: number): P2 => { let i = 1; while (i < at.length - 1 && at[i] < d) i++; const t = clamp((d - at[i - 1]) / (at[i] - at[i - 1] || 1)); return [mix(line[i - 1][0], line[i][0], t), mix(line[i - 1][1], line[i][1], t)]; };
  return steps(n, 0, long).map((d) => { const [a, b] = [point(Math.max(0, d - 0.2)), point(Math.min(long, d + 0.2))], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p: point(d), n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] as P2 }; });
}
/** One storey of outside wall along a line. */
export function row(m: Mesh, r: Rng, d: Deck, line: readonly P2[], pick: (n: P2, x: number) => { side: Side; skin?: Mat }, way: 1 | -1 = 1) {
  const pts = walk(line, m.fine ? 3.1 : 14).map((q) => ({ p: q.p, n: [q.n[0] * way, q.n[1] * way] as P2 }));
  const [y0, y1] = [d.y, d.y + d.h], skin0 = d.skin ?? "white", dark = d.glass ?? "glass";
  const v = (q: (typeof pts)[number], back: number, y: number): V3 => [q.p[0] - q.n[0] * back, y, Math.max(way > 0 ? 0 : -1, q.p[1] - q.n[1] * back)];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]], out: V3 = [a.n[0] + b.n[0], 0, a.n[1] + b.n[1]];
    const { side, skin = skin0 } = pick([out[0] / 2, out[2] / 2], (a.p[0] + b.p[0]) / 2);
    if (side === "none") continue;
    const flat = (mat: Mat, back: number, lo: number, hi: number, s = 0, e = 1) => { const [p, q, w, t] = [v(a, back, lo), v(b, back, lo), v(b, back, hi), v(a, back, hi)]; const l = (u: V3, o: V3, k: number): V3 => [mix(u[0], o[0], k), u[1], mix(u[2], o[2], k)]; m.quad(mat, l(p, q, s), l(p, q, e), l(t, w, e), l(t, w, s), out); };
    flat(skin, 0, y0 - 0.38, y0);
    if (side === "balcony") {
      const deep = d.setback ?? 1.9;
      if (m.fine) { flat(skin0, deep, y0, y1 - 0.1, 0, 0.26); flat(r.chance(0.32) ? "glass-lit" : dark, deep, y0, y1 - 0.1, 0.26, 1); const [p, q, w, t] = [v(a, deep, y0), v(a, 0.12, y0), v(a, 0.12, y1 - 0.38), v(a, deep, y1 - 0.38)]; m.pane("shade", p, q, w, t); }
      else { flat(dark, deep, y0, y1 - 0.1); flat(skin0, 0.03, y0, y0 + 1.3); continue; }
      flat(d.rail ?? "rail-glass", 0.03, y0, y0 + 1.05);
      if (m.fine) flat(skin0, 0.02, y0 + 1.05, y0 + 1.13);
    } else if (side === "band") {
      flat(skin, 0, y0, y0 + 0.75); flat(r.chance(0.2) ? "glass-lit" : dark, 0.08, y0 + 0.75, y1 - 0.65); flat(skin, 0, y1 - 0.65, y1 - 0.38);
      if (m.fine) flat(skin, 0.02, y0 + 0.75, y1 - 0.65, 0, 0.035);
    } else { flat(skin, 0, y0, y1 - 0.38); if (side === "windows" && m.fine) flat(r.chance(0.35) ? "glass-lit" : dark, -0.04, y0 + 0.85, y0 + 2.1, 0.22, 0.78); }
  }
}
/** One whole deck: its floor, its walls and the walls of its openings. */
export function deck(m: Mesh, r: Rng, d: Deck) {
  const line = edge(d, m.fine ? 14 : 6), wells = d.wells ?? [];
  floor(m, d.floor ?? "teak", line, d.y, wells); if (m.fine) floor(m, d.skin ?? "white", line, d.y - 0.38, wells, -1);
  const [side, front, back] = [d.side ?? "balcony", d.front ?? d.side ?? "balcony", d.back ?? d.side ?? "balcony"];
  const gap = wells.find((w) => w.open), outer = gap ? line.filter((p) => p[1] > gap.half || p[0] > gap.x1) : line;
  if (gap) { const i = line.findIndex((p) => p[1] > gap.half), [a, b] = [line[Math.max(0, i - 1)], line[i]]; outer.unshift([mix(a[0], b[0], (gap.half - a[1]) / (b[1] - a[1] || 1)), gap.half]); }
  m.both(() => {
    row(m, r, d, outer, (n, x) => { const k = (d.breaks ?? []).find((q) => x > q.x0 && x < q.x1 && Math.abs(n[1]) > 0.8); return k ?? { side: n[0] > 0.45 ? front : n[0] < -0.45 ? back : side }; });
    for (const w of wells) if ((w.side ?? "wall") !== "none") { const end = w.open ? outer[0][0] : w.x0; row(m, r, d, w.open ? [[w.x1, 0], [w.x1, w.half], [end, w.half]] : [[w.x1, 0], [w.x1, w.half], [end, w.half], [end, 0]], () => ({ side: w.side ?? "wall" })); }
  });
}
/** A glass rail along a deck's edge. */
export function rail(m: Mesh, line: readonly P2[], y: number, h = 1.2, mat: Mat = "rail-glass") {
  m.both(() => { const pts = walk(line, m.fine ? 4 : 12); for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], o: V3 = [a.n[0] + b.n[0], 0, a.n[1] + b.n[1]]; const p = (q: (typeof a), k: number): V3 => [q.p[0], y + k, q.p[1]]; m.pane(mat, p(a, 0), p(b, 0), p(b, h), p(a, h)); m.quad("white", p(a, h), p(b, h), p(b, h + 0.09), p(a, h + 0.09), o); m.quad("white", p(a, h + 0.09), p(b, h), p(b, h), p(a, h), [-o[0], 0, -o[2]]); if (m.fine) m.quad("white", p(a, 0), [mix(a.p[0], b.p[0], 0.03), y, mix(a.p[1], b.p[1], 0.03)], [mix(a.p[0], b.p[0], 0.03), y + h, mix(a.p[1], b.p[1], 0.03)], p(a, h), o); } });
}
/** The bridge: a band of leaning glass across the front, with an end that stands out over the water on each side. */
export function bridge(m: Mesh, d: Deck, widest: number, wingAt: number, wing = 7) {
  const line = edge(d, 18), out = (k: number) => line.filter(([x]) => x > d.fore - (d.rf ?? 14) - 6).map(([x, z]): P2 => [x + k * clamp((x - (d.fore - (d.rf ?? 14))) / 6), z + (z > 0 ? k * 0.3 : 0)]);
  const [y0, y1] = [d.y, d.y + d.h], rows = (a: number, b: number, k0: number, k1: number, mat: Mat) => m.both(() => m.sheet(mat, [[a, k0], [b, k1]].map(([y, k]) => out(k).map(([x, z]): V3 => [x, y, z])), ([, y]) => [d.fore - 40, y, 0]));
  rows(y0 - 0.4, y0 + 0.9, 0.5, 0.7, "white"); rows(y0 + 0.9, y1 - 0.5, 0.7, 1.5, "glass"); rows(y1 - 0.5, y1 + 0.15, 2.1, 2.1, "white");
  m.both(() => { const top = out(2.1); for (let i = 0; i + 1 < top.length; i++) { m.quad("white", [top[i][0], y1 + 0.15, top[i][1]], [top[i + 1][0], y1 + 0.15, top[i + 1][1]], [top[i + 1][0] - 5, y1 + 0.15, 0], [top[i][0] - 5, y1 + 0.15, 0], [0, 1, 0]); m.quad("white", [top[i][0], y1 - 0.5, top[i][1]], [top[i + 1][0], y1 - 0.5, top[i + 1][1]], [top[i + 1][0] - 5, y1 - 0.5, 0], [top[i][0] - 5, y1 - 0.5, 0], [0, -1, 0]); }
    const [z0, z1, a, b] = [d.half - 2, widest / 2, wingAt, wingAt + wing];
    m.box("white", a, b, y0 - 0.5, y0 + 0.9, z0, z1, { under: true }); m.box("glass", a + 0.2, b - 0.2, y0 + 0.9, y1 - 0.5, z0, z1 - 0.25); m.box("white", a - 0.4, b + 0.4, y1 - 0.5, y1 + 0.15, z0, z1, { under: true }); });
}
/** A row of enclosed lifeboats hung along both sides, at the middles given. */
export function boats(m: Mesh, xs: readonly number[], y: number, z: number, o: { top?: Mat; long?: number; hung?: number } = {}) {
  const long = o.long ?? 14.6, top = o.top ?? "boat-orange", n = m.fine ? 10 : 5;
  m.both(() => { for (const x of xs) {
    const shape = [[0, 0.05], [0.12, 0.6], [0.38, 1], [0.45, 1.03], [0.5, 0.96], [0.72, 0.86], [0.92, 0.55], [1, 0.1]] as const;
    m.sheet((r) => (r < 3 ? "boat-hull" : top), shape.map(([v, w]) => [...steps(n, -1, 1).map((t): V3 => [x + (t * long) / 2, y + v * 3.9, z + w * 2.1 * (1 - Math.abs(t) ** 3.4) ** 0.6]), ...steps(n, 1, -1).map((t): V3 => [x + (t * long) / 2, y + v * 3.9, z - w * 2.1 * (1 - Math.abs(t) ** 3.4) ** 0.6])]), [x, y + 1.8, z]);
    if (m.fine) for (let i = -3; i <= 3; i++) m.quad("glass", [x + i * 1.6 - 0.5, y + 2.3, z + 2.02], [x + i * 1.6 + 0.5, y + 2.3, z + 2.02], [x + i * 1.6 + 0.5, y + 2.85, z + 1.88], [x + i * 1.6 - 0.5, y + 2.85, z + 1.88], [0, 0, 1]);
    for (const e of [-1, 1]) { const q = x + e * long * 0.36; m.box("white", q - 0.25, q + 0.25, y - 0.4, y + (o.hung ?? 5.2), z - 3.2, z - 2.5); m.box("white", q - 0.22, q + 0.22, y + (o.hung ?? 5.2) - 0.5, y + (o.hung ?? 5.2), z - 3, z + 0.6); if (m.fine) m.rod("steel", [q, y + 3.5, z], [q, y + (o.hung ?? 5.2) - 0.4, z], 0.06, 3); }
  } });
}
