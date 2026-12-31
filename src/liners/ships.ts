// The eleven liners: the two largest classes of each of five lines, with both of the first two ships of the largest class of all. Lengths, widths and draughts are in src/data with their sources. Heights over the water, and where each thing stands on the decks, are judged by eye from
// photographs and the lines' published deck descriptions. No name, mark or logo is drawn, and the colours painted on the hulls are this package's own plain shapes.
import { boats, bridge, type Deck, deck, edge, floor, hatch, hull, hullShape, ports, rail, ribbon, row, type Shape, type Side, type Well } from "./body.ts";
import { furnish } from "./furnish.ts";
import { helix, Mesh, mix, oval, type P2, rect, rng, smooth, spline, steps, TAU, type V3 } from "./kit.ts";
import type { Mat } from "./materials.ts";
import * as T from "./tops.ts";

/**
 * The id of a detailed liner.
 *
 * @example
 * ```ts
 * import { type LinerId, liner } from "@johnmorrisdotca/fune-ships/liners";
 *
 * const id: LinerId = "norwegian-aqua";
 * console.log(liner(id, "coarse").triangles);
 * ```
 */
export type LinerId = "icon-of-the-seas" | "star-of-the-seas" | "utopia-of-the-seas" | "msc-world-america" | "msc-euribia" | "carnival-jubilee" | "carnival-panorama" | "norwegian-encore" | "norwegian-aqua" | "star-princess" | "discovery-princess";
type Rng = T.Rng;
interface Plan { L: number; B: number; D: number; seed: number; widest: number; rake: number; entry: readonly [number, number]; sheer: number; edge: number; paint: Mat; bow?: Mat; stern?: number; counter?: number; lip?: number; flat?: number; leave?: readonly string[]; from?: number; winches?: boolean }
interface Yard { m: Mesh; r: Rng; X: (f: number) => number; D: number; L: number; half: number; s: Shape; fine: boolean }

/** Lays the hull. `edge` is how high its side stands over the water and `sheer` how high it stands at the bow, from the share `from` of its length. */
function lay(p: Plan, fine: boolean): Yard {
  const m = new Mesh(fine, p.leave), X = (f: number) => (f - 0.5) * p.L, from = X(p.from ?? 0.76);
  const h = { length: p.L, beam: p.B, draught: p.D, rake: p.rake, entry: p.entry, stern: p.stern, counter: p.counter, lip: p.lip, flat: p.flat, paint: p.paint, top: (x: number) => p.D + p.edge + (p.sheer - p.edge) * smooth(from, from + 26, x) + 1.2 * smooth(from + 26, p.L / 2, x) };
  hull(m, h); const s = hullShape(h);
  // the deck over the hull, and the foredeck with its winches
  const low = p.D + p.edge, back = s.back(low) + 0.02, aft = [...steps(8, 0, 1).map((t) => back + 14 * t * t), ...steps(16, back + 14, from + 27).slice(1)], fore = steps(24, from + 26, s.stem(p.D + p.sheer) - 0.4);
  m.both(() => { const lay = (mat: Mat, xs: readonly number[], y: (x: number) => number) => { for (let i = 0; i + 1 < xs.length; i++) { const [a, b] = [xs[i], xs[i + 1]], [ya, yb] = [y(a), y(b)]; m.quad(mat, [a, ya, 0], [b, yb, 0], [b, yb, s.wide(b, yb)], [a, ya, s.wide(a, ya)], [0, 1, 0]); } };
    lay("teak", aft, () => low); lay(p.bow ?? "deck-green", fore, (x) => h.top(x) - 1.07); const x = from + 26, hi = h.top(x) - 1.1; m.quad("white", [x, low, 0], [x, hi, 0], [x, hi, s.wide(x, hi)], [x, low, s.wide(x, low)], [-1, 0, 0]);
    if (fine && p.winches) for (const [f, z] of [[0.955, 3.4], [0.94, 6]] as const) { const x = X(f), y = h.top(x) - 1.1; m.drum("grey", x, z, 0.9, y, y + 1.3, 12); m.box("white", x - 2.6, x - 1, y, y + 1.2, z - 0.8, z + 0.8); m.rod("dark", [x + 1, y + 0.4, z], [x + 6, y + 0.4, z * 0.7], 0.12, 5); } });
  m.rod("white", [X(0.985), h.top(X(0.985)) - 1, 0], [X(0.985) - 1, h.top(X(0.985)) + 8, 0], 0.18, 6);
  return { m, r: rng(p.seed), X, D: p.D, L: p.L, half: p.B / 2, s, fine };
}
/** Storeys of cabins, one over the other. */
function stack(q: Yard, n: number, y: number, h: number, make: (i: number) => Omit<Deck, "y" | "h">) { for (let i = 0; i < n; i++) deck(q.m, q.r, { y: y + i * h, h, ...make(i) }); return y + n * h; }
/** The storey of the lifeboats, set in under the cabins, and the boats in it. */
function boatDeck(q: Yard, y: number, h: number, f0: number, f1: number, at: readonly number[], top: Mat, inset = 4.6, long?: number) {
  deck(q.m, q.r, { y, h, aft: q.X(f0), fore: q.X(f1), half: q.half - inset, ra: 3, rf: 6, side: "windows", floor: "teak" });
  boats(q.m, at.map(q.X), y + 0.7, q.half - 1.7, { top, hung: h - 0.5, long });
}
/** An open deck: a floor and a rail, and nothing over it. */
function open(q: Yard, y: number, d: Partial<Deck> & { aft: number; fore: number; half: number }, wells: readonly Well[] = [], mat: Mat = "rail-glass") { const line = edge({ y, h: 3, ...d }, q.fine ? 14 : 6); floor(q.m, d.floor ?? "teak", line, y, wells); floor(q.m, "white", line, y - 0.4, wells, -1); q.m.both(() => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; q.m.quad("white", [a[0], y - 0.4, a[1]], [b[0], y - 0.4, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], [a[1] - b[1], 0, b[0] - a[0]]); } }); rail(q.m, line, y, 1.25, mat); }
/** Holes for windows in rows along the hull. */
function portRows(q: Yard, f0: number, f1: number, ys: readonly number[], pitch = 4.2) { for (const [i, y] of ys.entries()) ports(q.m, q.s, q.r, q.X(f0) + i * 0.8, q.X(f1), q.D + y, pitch, 1.3, 1.1); for (const f of [0.2, 0.36, 0.63]) hatch(q.m, q.s, q.X(f), q.D + 1.6, 4.5, 3.2, "shade"); hatch(q.m, q.s, q.X(0.9), q.D + 9, 4, 4.6, "dark"); }

/** What is not the same on the two sisters. */
interface Sister { L: number; B: number; D: number; seed: number; tubs: number; ball: readonly Mat[]; slides: readonly Mat[]; ground: readonly Mat[] }
const ICON: Sister = { L: 364.75, B: 48.47, D: 9.25, seed: 7, tubs: 2, ball: ["orange", "yellow", "white", "teal"], slides: ["purple", "teal", "orange", "pink", "yellow", "lime"], ground: ["yellow", "pink", "teal"] };
const STAR: Sister = { L: 364.83, B: 48.48, D: 9.4, seed: 11, tubs: 3, ball: ["red", "green", "hull-sky", "red"], slides: ["blue", "orange", "purple", "red", "pink", "green"], ground: ["pink", "purple", "yellow"] };
/**
 * The heights of the decks of Icon and Star of the Seas over the keel, in metres: the boats, the garden at the stern, and the pools on top. Cabins are 3 m from floor to floor.
 *
 * @example
 * ```ts
 * import { ICON_DECKS } from "@johnmorrisdotca/fune-ships/liners";
 *
 * console.log(ICON_DECKS.top); // 50
 * ```
 */
export const ICON_DECKS = { boats: 21.4, garden: 29, top: 50, storey: 3 } as const;
/**
 * The pool that hangs between the two cabin wings at the stern, in the part named `hung-pool`: its ends, half its width, its foot and its water.
 *
 * @example
 * ```ts
 * import { HUNG_POOL, liner } from "@johnmorrisdotca/fune-ships/liners";
 *
 * // leave the pool out, to put your own water there
 * const ship = liner("star-of-the-seas", "coarse", ["hung-pool"]);
 * console.log(ship.triangles, HUNG_POOL.water);
 * ```
 */
export const HUNG_POOL = { x0: -164.5, x1: -153, half: 8.4, foot: 45.8, water: 50.9 } as const;

/** One of the two cabin wings at the stern, storey by storey, rounded on both its corners. */
function wings(q: Yard, x0: (i: number) => number, x1: number, gap: number, n: number) {
  const { m, r, half } = q, { garden, storey } = ICON_DECKS, k = m.fine ? 9 : 4;
  const line = (i: number, g = 0): P2[] => { const a = x0(i) - g, inner = gap - g, outer = half + g, [ri, ro] = [5, 8.5], e = 0.78; return [[x1, inner], ...steps(k, 0, Math.PI / 2).map((t): P2 => [a + ri * (1 - Math.sin(t) ** e), inner + ri * (1 - Math.cos(t) ** e)]), ...steps(k, 0, Math.PI / 2).map((t): P2 => [a + ro * (1 - Math.cos(t) ** e), outer - ro * (1 - Math.sin(t) ** e)]), [x1, outer]]; };
  for (let i = 0; i < n; i++) { const y = garden + i * storey, at = line(i); m.both(() => { if (i) { m.fan("teak", at, y); if (m.fine) m.fan("white", at, y - 0.38, -1); } row(m, r, { y, h: storey, aft: x0(i), fore: x1, half, glass: i % 2 ? "glass" : "glass-blue" }, at, () => ({ side: "balcony", skin: "led-blue" })); }); }
  const y = ICON_DECKS.top, roof = line(n - 1, 0.5); m.both(() => { m.prism("white", roof, y - 0.4, y, { top: "teak", under: true }); }); rail(m, roof.slice(1), y, 1.25);
  return roof;
}
/** The stern of the two sisters: the white band over the pale foot of the hull, two terraces, and the arch that grows out of the band. */
function archStern(q: Yard) {
  const { m, s, X, D, half, fine } = q, { boats: y0, garden: y1 } = ICON_DECKS, foot = D + 8.2, back = (y: number) => s.back(y) - 0.3, wide = (y: number) => s.wide(s.back(y), y);
  m.part = "stern";
  // the band: white in the middle and along the top, dark blue where it rises towards the sides
  const rise = (z: number) => foot + 2.9 * smooth(9, 17.5, z);
  m.both(() => { for (const [mat, lo, hi] of [["hull-navy", () => foot, rise], ["white", rise, () => y0]] as const) m.sheet(mat, steps(fine ? 7 : 3).map((t) => steps(fine ? 24 : 12).map((u): V3 => { const z0 = u * wide(y0), y = mix(lo(z0), hi(z0), t); return [back(y), y, u * wide(y)]; })), ([, y, z]) => [q.X(0.2), y, z]); });
  m.both(() => { const t = steps(fine ? 10 : 4), a = 11.6; m.sheet("hull-navy", [foot, mix(foot, y0, 0.33), mix(foot, y0, 0.66), y0 - 0.02].map((y) => t.map((u): V3 => { const x = s.back(y) + a * u * u; return [x - 0.3 * (1 - u) ** 2, y, s.wide(x, y) + 0.14 * Math.min(1, u * 5)]; })), ([x, y]) => [x + 20, y, 0]); });
  // the wall between the terraces: pale blue, with a row of round windows, and white along the sides as far as the boats
  const [a, e] = [X(0.026), X(0.118)], wall = edge({ y: y0, h: 7, aft: a, fore: e, half: half - 0.5, ra: 9, pa: 3.4, rf: 0.2, pf: 9 }, m.fine ? 12 : 6);
  m.both(() => { for (let i = 0; i + 1 < wall.length; i++) { const [p, w] = [wall[i], wall[i + 1]], mat: Mat = p[0] > a + 8 ? "white" : "hull-ice"; m.quad(mat, [p[0], y0, p[1]], [w[0], y0, w[1]], [w[0], y1, w[1]], [p[0], y1, p[1]], [p[1] - w[1], 0, w[0] - p[0]]); } });
  if (m.fine) m.both(() => { for (let i = 0; i < 7; i++) { const z = 1.6 + i * 2.1; m.block("glass-lit", a - 0.12, y0 + 2.6, z, 0.1, 1.5, 1.2); } });
  rail(m, edge({ y: y0, h: 3, aft: s.back(y0) + 0.3, fore: a + 14, half: half - 0.5, ra: 8, pa: 4 }, 10).filter(([x, z]) => x < a + 8 && (z > 0 || x < a)), y0 + 0.05, 1.2);
  // the garden's own deck, standing out over it all, with a white edge that is lit from below at night
  const lip = edge({ y: y1, h: 3, aft: X(0.0145), fore: e, half: half + 0.15, ra: 13, pa: 3, rf: 0.2, pf: 9 }, m.fine ? 14 : 7), outer = lip.filter(([x]) => x < e - 0.3);
  floor(m, "teak", lip, y1); floor(m, "white", lip, y1 - 1.5, [], -1);
  m.both(() => { for (let i = 0; i + 1 < outer.length; i++) { const [p, w] = [outer[i], outer[i + 1]], out: V3 = [p[1] - w[1], 0, w[0] - p[0]]; m.quad("white", [p[0], y1 - 1.5, p[1]], [w[0], y1 - 1.5, w[1]], [w[0], y1 + 0.05, w[1]], [p[0], y1 + 0.05, p[1]], out); const g = 0.06; m.quad("led-blue", [p[0] - g, y1 - 1.5, p[1]], [w[0] - g, y1 - 1.5, w[1] + g], [w[0] - g, y1 - 1.25, w[1] + g], [p[0] - g, y1 - 1.25, p[1]], out); } });
  rail(m, outer, y1 + 0.05, 1.25);
  // the arch, in one piece with the band, a line of light along both its edges, and four wires; the line's mark that hangs there is left out
  m.part = "arch";
  const side: V3[] = [[-17.6, 21], [-15.8, 21.6], [-13.6, 23.3], [-11.6, 26.4], [-9.6, 31.2], [-7, 36], [-3.8, 39.4], [0, 40.6]].map(([z, y]): V3 => [X(0.0125) - 0.5 + (y - 22) * 0.02 + 2.4 * smooth(13, 17.6, -z), y, z]);
  const path = spline([...side, ...side.slice(0, -1).reverse().map(([x, y, z]): V3 => [x, y, -z])], m.fine ? 0.9 : 3);
  m.sweep("white", path, rect(-0.75, 0.75, -1.05, 1.05), {}); for (const v of [-1.09, 1.09]) m.sweep("led-blue", path, rect(-0.83, 0.2, v - 0.1, v + 0.1));
  if (m.fine) m.both(() => { const x = X(0.0125); m.rod("steel", [x, 34, 0], [x, 36.4, 6.2], 0.07); m.rod("steel", [x, 34, 0], [x, 32, 8.8], 0.07); });
}
/** A canopy of eight petals on a mast, open under its edge. */
function petals(q: Yard, x: number, y: number, rx: number, rz: number, h: number, low: number) {
  const { m } = q, n = m.fine ? 6 : 1; for (let k = 0; k < 8; k++) { const a0 = (k / 8) * TAU, rows = steps(m.fine ? 8 : 2, 0.12, 1).map((t) => steps(n).map((u): V3 => { const a = a0 + (u * TAU) / 8, dip = 1 - 0.1 * Math.cos((u - 0.5) * TAU) * -1 * t - 0.1; return [x + Math.cos(a) * rx * t * dip, y + h - (h - low) * t ** 0.6 + 1.2 * t * Math.abs(u * 2 - 1), Math.sin(a) * rz * t * dip]; })); m.sheet(k % 2 ? "white" : "hull-sky", rows, [x, y - 30, 0]); m.sheet("white", rows.map((r) => r.map(([a, b, c]): V3 => [a, b - 0.12, c])), [x, y + 90, 0]); m.rod("white", [x + Math.cos(a0) * rx * 0.95, y, Math.sin(a0) * rz * 0.95], [x + Math.cos(a0) * rx * 0.95, y + low + 1.2, Math.sin(a0) * rz * 0.95], 0.2, 6); }
}
/** Icon of the Seas and Star of the Seas, drawn from photographs of Star. */
function sister(o: Sister, fine: boolean, leave: readonly string[] = []) {
  const { boats: yb, garden, top: y, storey } = ICON_DECKS, { D } = o, q = lay({ L: o.L, B: o.B, D, seed: o.seed, widest: 66, rake: 1.5, entry: [70, 96], sheer: 24, edge: yb - D, paint: "hull-ice", bow: "shade", stern: 11, lip: 5, flat: 0.74, from: 0.872, leave }, fine), { m, r, X, half, s } = q, gap = 9;
  portRows(q, 0.13, 0.84, [4, 7.4]);
  ribbon(m, s, "hull-navy", X(0.044), X(0.31), (x) => D + mix(5.7, 8.2, (1 - (x - X(0.044)) / (X(0.31) - X(0.044))) ** 4), (x) => D + 5.9 + 6.08 * (1 - (x - X(0.044)) / (X(0.31) - X(0.044))) ** 1.7);
  m.part = "boats"; boatDeck(q, yb, 7.2, 0.115, 0.885, [0.149, 0.211, 0.273, 0.333, 0.607, 0.663, 0.72, 0.777, 0.832], "yellow");
  // the tall glass wall amidships, in its white frame
  m.both(() => { const [a, b] = [X(0.489), X(0.577)]; m.box("white", a, b, yb, garden - 0.4, half - 4.8, half - 0.1); m.quad("glass-blue", [a + 1, yb + 0.9, half - 0.04], [b - 1, yb + 0.9, half - 0.04], [b - 1, garden - 1.1, half - 0.04], [a + 1, garden - 1.1, half - 0.04], [0, 0, 1]); if (fine) for (let i = 1; i < 11; i++) m.box("white", mix(a + 1, b - 1, i / 11) - 0.12, mix(a + 1, b - 1, i / 11) + 0.12, yb + 0.9, garden - 1.1, half - 0.1, half + 0.03); });
  archStern(q);
  m.part = "cabins"; const back = X(0.115), park: Well = { x0: X(0.42), x1: X(0.625), half: 9, side: "balcony" };
  wings(q, (i) => X(i === 0 ? 0.038 : i === 1 ? 0.031 : 0.0255 - 0.0004 * i), back, gap, 7);
  stack(q, 7, garden, storey, (i) => ({ aft: back, fore: X([0.904, 0.904, 0.904, 0.904, 0.903, 0.904, 0.8][i]), half, ra: 0.3, pa: 9, rf: i === 6 ? 0.5 : 44, pf: i === 6 ? 9 : 2.3, front: i < 3 ? "wall" : "windows", wells: [park], ...(i > 1 && i < 6 ? { glass: "glass-blue" as Mat, rail: "rail-blue" as Mat } : {}), breaks: [{ x0: X(0.255), x1: X(0.275), side: "band", skin: "dark" }, { x0: X(0.505), x1: X(0.535), side: "band", skin: "dark" }] }));
  // the white brow that sweeps down from the front of the house to the foredeck
  m.both(() => m.sheet("white", ([[garden, 0.934], [32, 0.928], [35, 0.9165], [36.8, 0.9095], [38.4, 0.9055]] as const).map(([h, f]) => { const line = edge({ y: h, h: 1, aft: X(0.7), fore: X(f), half: half + 0.12, rf: X(f) - X(0.79), pf: 2.3 }, fine ? 26 : 12); return line.slice(-(fine ? 18 : 8)).map(([a, z]): V3 => [a, h, z]); }), ([, h]) => [X(0.7), h - 8, 0]));
  // the garden between the wings: a splash pool, coloured ground, tall green cones and pillars
  m.part = "garden"; const g = garden; T.splash(m, r, X(0.068), X(0.11), g, -7.6, 7.6, { ground: o.ground[0], colours: ["red", "yellow", "teal", "purple"] }); T.pool(m, r, g, oval(X(0.034), 0, 5, 6.5), { swimmers: 9, up: 0.5 });
  for (const [i, [f, z, a, b]] of ([[0.055, 4.4, 5, 3], [0.056, -4.2, 4.6, 3.2], [0.021, 9, 3, 4], [0.0215, -9, 3, 4]] as const).entries()) T.disc(m, i === 1 ? "neon-violet" : o.ground[i % 3], X(f), g, z, a, b, 0.04 + i * 0.01);
  m.both(() => { for (const [f, z, h] of [[0.03, 11.2, 5.4], [0.0335, 9.2, 4], [0.0275, 14.4, 4.6], [0.065, 8.3, 5], [0.1, 8.2, 5.4]] as const) if (fine || h > 5) m.turn("chartreuse", X(f), z, [[0.5, g], [1.05, g + 0.9], [1, g + h * 0.6], [0.5, g + h * 0.93], [0, g + h]], 12); for (const z of [10.5, 16.5]) m.drum("chartreuse", X(0.0345), z, 0.6, g, g + storey - 0.4, 12); T.tree(m, r, X(0.022), g, 7.6, 5, true); });
  m.box("neon-violet", back - 0.35, back - 0.2, g + 0.2, g + 2.6, -8.5, 8.5); T.crowd(m, r, 34, X(0.02), X(0.11), g + 0.05, -8, 8);
  m.part = "park"; parkland(q, X(0.42), X(0.625), garden, 8.8);

  m.part = "top"; open(q, y, { aft: back, fore: X(0.82), half, ra: 0.3, pa: 9, rf: 12, pf: 3 }, [park]);
  // the pool that hangs across the gap, with a glass wall towards the sea
  m.part = "hung-pool"; { const p = HUNG_POOL; m.box("white", p.x0, p.x1 + 8, p.foot, p.foot + 1, -gap, gap, { under: true }); m.box("white", p.x1, p.x1 + 8, p.foot + 1, y, -gap, gap, { top: "teak", under: true }); m.box("water", p.x0 + 0.3, p.x1, p.foot + 1, p.water, -p.half, p.half); m.pane("rail-blue", [p.x0, p.foot + 1, -gap], [p.x0, p.foot + 1, gap], [p.x0, y + 1.7, gap], [p.x0, y + 1.7, -gap]); m.box("led-blue", p.x0 - 0.1, p.x0 + 0.15, y + 1.7, y + 1.95, -gap, gap); m.box("led-blue", p.x0 - 0.06, p.x0, p.foot + 0.2, p.foot + 0.5, -gap, gap); m.both(() => m.box("white", p.x0, p.x1, p.foot + 1, y + 1.1, p.half, gap)); if (fine) for (let i = 0; i < 9; i++) T.person(m, r, r.range(p.x0 + 1.5, p.x1 - 1), p.water - 1.2, r.range(-7.5, 7.5)); }
  m.part = "top"; m.box("white", X(0.1), back + 0.4, y - 0.5, y, -gap, gap, { top: "teak", under: true });
  // on the wings: palm leaves and shade to port, a round bar with a deck on its roof to starboard
  for (const f of [0.036, 0.05, 0.064]) { const x = X(f), z = -19; m.rod("chartreuse", [x, y, z], [x + 0.4, y + 4, z], 0.28, 6); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU, c = Math.cos(a), d = Math.sin(a); m.sheet("leaf", [-1, 0, 1].map((w) => steps(5).map((t): V3 => { const l = t * 3.6, u = w * 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08)); return [x + 0.4 + c * l - d * u, y + 4 + 1.5 * Math.sin(t * 2.6) - Math.abs(w) * 0.16, z + d * l + c * u]; })), [x, y + 3, z]); } }
  T.cabanas(m, X(0.07), 4, y, -15, "orange"); T.tub(m, r, X(0.045), y, 16.6, 2.3); const lift = T.house(m, r, X(0.055), X(0.112), y, 6.6, 1, { z: 16.6, roof: "teak", h: 4.4, round: 3, skin: "white" }); m.prism("hull-sky", oval(X(0.0835), 16.6, 11.1, 7.3, 36, 3), lift - 1.3, lift - 0.8, { under: true });
  T.umbrellas(m, X(0.066), X(0.1), lift, 16.6, 4, "white", "hull-sky"); T.loungers(m, r, X(0.062), X(0.105), lift, 11.5, 15, "z+", "hull-sky");

  // the lookout: a cabin on two leaning legs, a painted ball beside it with a round deck on top, and the slides that start there
  m.part = "slides"; { const x = X(0.135), h = y + 19.5; for (const [z0, z1] of [[-8.5, -3.6], [8.5, 2.6]] as const) m.sweep((_, i) => (i % 2 ? "hull-sky" : "white"), [[x + 9, y, z0], [x + 5, y + 10, mix(z0, z1, 0.5)], [x + 1.5, h, z1]], rect(-1.5, 1.5, -1.1, 1.1));
    m.box("white", x - 4, x + 5, h, h + 1.3, -9.5, 5.2, { under: true }); m.box("glass", x - 3.8, x + 4.8, h + 1.3, h + 4, -9.3, 5); m.box("white", x - 4.4, x + 5.4, h + 4, h + 5, -9.9, 5.6, { under: true, top: "hull-sky" }); if (fine) for (let z = -9.3; z < 5.2; z += 2.4) m.box("white", x - 3.9, x - 3.75, h + 1.3, h + 4, z - 0.12, z + 0.12);
    const [bx, bz, rad] = [x + 1, -9.6, 4.6]; if (!fine) m.ball(o.ball[0], bx, y + 7.4, bz, rad, 14); else for (const w of [1, -1] as const) for (let j = 0; j < 7; j++) for (let i = 0; i < 16; i++) { if (w < 0 && j > 4) continue; const at = (a: number, b: number): V3 => { const u = (b / 7) * (Math.PI / 2), c = ((a + (b % 2) / 2) / 16) * TAU; return [bx + Math.cos(u) * Math.cos(c) * rad, y + 7.4 + w * Math.sin(u) * rad, bz + Math.cos(u) * Math.sin(c) * rad]; }; m.sheet(o.ball[Math.floor((i + j * 2 + (w < 0 ? 3 : 0)) / 3) % o.ball.length], [[at(i, j), at(i + 1, j)], [at(i, j + 1), at(i + 1, j + 1)]], [bx, y + 7.4, bz]); }
    m.turn("hull-sky", bx, bz, [[3.4, y], [2.6, y + 1.4], [2.5, y + 4.2]], 18); m.prism("white", oval(bx, bz, 5.4, 5.4, 26), y + 12, y + 12.5, { under: true, top: "teak" }); for (const [a, b] of oval(bx, bz, 5.2, 5.2, 26).map((p, i, l) => [p, l[(i + 1) % l.length]] as const)) m.pane("rail-glass", [a[0], y + 12.5, a[1]], [b[0], y + 12.5, b[1]], [b[0], y + 13.7, b[1]], [a[0], y + 13.7, a[1]]);
    T.crowd(m, r, 9, bx - 3, bx + 3, y + 12.5, bz - 3, bz + 3);
    // three slides wind forward from the cabin, and three wind back from a second tower
    const t2 = X(0.292), h2 = 16; T.tower(m, t2, y, 0, h2, { w: 8, roof: "teal", floors: 5, posts: "orange" }); T.tower(m, x + 8, y, 0, 15, { w: 5, floors: 5 });
    ([[x + 10, h - 1, 3, 27, 9.5, 6.2, 2.1, 0.8], [x + 10, h - 5, -2, 26, -9, 5.4, 1.6, 1], [x + 10, h - 8, 1, 14, 9, 4.4, 1.3, 0.8], [t2 - 4, y + h2 - 0.6, -2, -13, -9.5, 6.6, 1.2, 1.5], [t2 - 4, y + h2 - 3.8, 2, -14, 8.6, 6, 1.4, 1.5], [t2 - 4, y + h2 - 6.6, 0, -25, 0, 4.4, 1.1, 0.9]] as const).forEach(([sx, sy, sz, dx, z, rad, turns, tube], i) => { const w = dx > 0 ? 1 : -1, sd = z >= 0 ? 1 : -1, turn = helix(sx + dx, z, rad, sy - 1.2, y + 2.4, sd * w * turns, w > 0 ? Math.PI : 0, 16), e = turn[turn.length - 1]; T.slide(m, spline([[sx, sy, sz], [sx + dx * 0.3, sy - 0.5, mix(sz, z, 0.5)], ...turn.filter((_, k) => k % 3 === 0), e, [e[0] + w * 2.5, y + 1.6, e[2] + sd * 1.2]], 1.4), tube, o.slides[i], { deck: y, open: i === 2, other: i === 4 ? "yellow" : undefined }); });
    m.turn("lime", t2 + 1, 13.4, [[0.6, y + 2.4], [2.2, y + 3], [4.2, y + 5], [4.9, y + 7.6], [4.7, y + 7.6], [3.9, y + 5.2], [0, y + 3]], 22); for (const a of [0.5, 2.1, 3.7, 5.3]) m.rod("orange", [t2 + 1 + Math.cos(a) * 4, y, 13.4 + Math.sin(a) * 4], [t2 + 1 + Math.cos(a) * 4, y + 5, 13.4 + Math.sin(a) * 4], 0.18, 6); }
  if (fine) T.ropes(m, r, X(0.2), X(0.262), y, 19.5, 26.4, { mast: "white", pad: "teal", high: 8 }); T.golf(m, r, X(0.2), X(0.262), y, -22.6, -17, 9); T.surf(m, r, X(0.318), y, 17.5, 15, 9); T.climb(m, r, X(0.312), y, -20, 9, 13, Math.PI / 2, "orange"); T.court(m, X(0.31), X(0.339), y, -9, 9, { ground: "blue", inner: "purple" });
  (["yellow", "neon-pink", "purple", "teal"] as const).forEach((mat, i) => { const x = X(0.272 + i * 0.0125); m.box(mat, x - 2, x + 2, y + 3.1, y + 3.4, -23.4, -18.6, { under: true }); m.box("white", x - 1.9, x - 1.6, y, y + 3.1, -23.2, -22.9); });

  // two funnels side by side, ringed in blue and white, with a white shell of shade in front of each
  m.part = "funnels"; for (const sd of [-1, 1]) { const [fx, fz] = [X(0.372), sd * 12.5], n = fine ? 26 : 9; T.house(m, r, fx - 11, fx + 11, y, 9.5, 2, { z: fz }); m.turn("white", fx, fz, [[10.6, y + 6.2], [9.4, y + 7.6], [8.6, y + 8]], 28);
    const w = (t: number) => 8.6 - 3.4 * t ** 0.75; m.sheet((a, i) => (a % 2 || (Math.abs((i / 28 + a / n) % 1 - 0.55) < 0.07 && a > 3) ? "white" : a > n * 0.72 ? "hull-azure" : "blue"), steps(n).map((t) => steps(fine ? 28 : 14, 0, TAU).map((a): V3 => [fx + Math.cos(a) * w(t), y + 8 + t * 14, fz + Math.sin(a) * w(t)])), ([, h2]) => [fx, h2, fz]);
    m.turn("white", fx, fz, [[5.2, y + 22], [5.7, y + 22.2], [5.7, y + 22.9], [0, y + 22.9]], 24); for (const e of [-1, 1]) T.pipes(m, fx, y + 22.6, fz + e * 1.5, 6.4, fine ? 3 : 1, { mat: "steel", r: 0.8, lean: -0.05, pitch: 2.3 });
    m.sheet("white", steps(4, 0.05, 1).map((t) => steps(20, 0, TAU).map((a): V3 => [X(0.404) + Math.cos(a) * 8.5 * t, y + 8.4 - 2 * t * t - Math.cos(a) * t * 1.3, fz + Math.sin(a) * 8 * t])), [X(0.404), y - 20, fz]); m.sheet("shade", steps(4, 0.05, 1).map((t) => steps(20, 0, TAU).map((a): V3 => [X(0.404) + Math.cos(a) * 8.5 * t, y + 8.2 - 2 * t * t - Math.cos(a) * t * 1.3, fz + Math.sin(a) * 8 * t])), [X(0.404), y + 60, fz]); m.rod("white", [X(0.404), y, fz], [X(0.404), y + 8.3, fz], 0.35, 8); T.bar(m, r, X(0.404), y, fz, 2.6, "hull-sky"); }

  // the calm half: pools along both sides of the park, tubs, and the great canopy over the bar with its blue shaft
  m.part = "top"; T.gallery(m, r, X(0.424), X(0.655), y + 3.8, half - 0.2, 18.2, y);
  m.both((sd) => { T.pool(m, r, y, oval(X(0.482), 14, 17, 3.7, 34, 3), { swimmers: 11 }); T.pool(m, r, y, oval(X(0.608), 14, 7, 3.6, 26), { swimmers: 6 }); T.tub(m, r, X(0.546), y, 14.2, 2.4); if (o.tubs > 2 || sd > 0) T.tub(m, r, X(0.64), y, 14, 2.2); T.umbrellas(m, X(0.44), X(0.645), y + 3.8, 22, 16, "white", "hull-sky"); });
  for (const f of [0.436, 0.612]) m.box("teak", X(f) - 4, X(f) + 4, y - 0.35, y, -9.4, 9.4, { under: true }); m.box("white", X(0.552), X(0.6), y - 0.4, y, -9.4, 9.4, { under: true, top: "teak" });
  m.part = "canopy"; { const x = X(0.576); petals(q, x, y, 21, 17, 17, 8); T.bar(m, r, x, y, 0, 4.4, "yellow", "yellow"); m.turn("chartreuse", x, 0, [[1.6, y + 3], [2, y + 9], [3.6, y + 15.6]], 18); m.turn("hull-sky", x + 1, 0, [[4.2, y + 15], [3.5, y + 21], [3.2, y + 29], [3.4, y + 29.3], [2.9, y + 29.3], [0, y + 28.6]], 26, [-0.1, 0]); }
  m.part = "top"; T.pool(m, r, y, oval(X(0.648), 0, 5.6, 10, 30), { swimmers: 9 });
  m.part = "house"; { const roof = T.house(m, r, X(0.675), X(0.79), y, half - 1.6, 3, { roof: "teak" }); T.house(m, r, X(0.72), X(0.775), roof, 11, 1, { roof: "white", round: 3 }); T.loungers(m, r, X(0.68), X(0.71), roof, -18, 18, "x-", "hull-sky"); T.pool(m, r, roof, oval(X(0.7), -17, 4, 3), { swimmers: 3 }); T.mast(m, X(0.752), roof + 3.1, 12); for (const [f, z, a] of [[0.73, 16, 2.4], [0.73, -16, 2.4], [0.782, 15, 2.8], [0.782, -15, 2.8]] as const) T.radome(m, X(f), roof, z, a); }
  T.crowd(m, r, 60, X(0.42), X(0.66), y, 9.5, 23); T.crowd(m, r, 40, X(0.42), X(0.66), y, -23, -9.5); T.crowd(m, r, 30, X(0.12), X(0.34), y, -17, 17);

  // the bridge, and the glass theatre over it: dark glass below, pale blue tiles above
  m.part = "dome"; const front = { y: y - storey, h: storey, aft: X(0.795), fore: X(0.912), half, rf: 43, pf: 2.3 }; deck(m, r, { ...front, ra: 0.3, pa: 9, side: "band", skin: "dark", glass: "glass" }); bridge(m, front, 66, X(0.8), 9);
  const [cx, wide] = [X(0.846), 25.5], ring = oval(cx, 0, wide, 23.6, 40, 2.2); m.prism("white", ring, y - 0.2, y + 0.5); T.dome(m, cx, y + 0.5, 0, wide - 0.3, 23.4, 19, { round: 36, up: 9, square: 2.2, glass: (j, i) => (j < 4 ? "glass-dome" : j === 4 && i % 3 === 0 ? "glass" : "hull-ice"), ribs: fine });
  m.turn("hull-sky", cx, 0, [[7, y + 18.6], [6.6, y + 20.6], [3, y + 21.4], [0, y + 21.6]], 24); m.rod("white", [cx, y + 21.4, 0], [cx, y + 26, 0], 0.14, 6); m.part = "";
  disc(q, X(0.946), D + 23.2, 8.5); return m;
}
const icon = (fine: boolean, leave?: readonly string[]) => sister(ICON, fine, leave), star = (fine: boolean, leave?: readonly string[]) => sister(STAR, fine, leave);
const disc = (q: Yard, x: number, y: number, rad: number) => { q.m.prism("white", oval(x, 0, rad, rad, 30), y, y + 0.1); q.m.prism("hull-azure", oval(x, 0, rad * 0.88, rad * 0.88, 30), y + 0.05, y + 0.14); };
/** A garden at the foot of a well between two walls of cabins. */
function parkland(q: Yard, x0: number, x1: number, y: number, half: number) {
  const { m, r } = q; m.box("teak-pale", x0, x1, y, y + 0.1, -half, half); const n = Math.round((x1 - x0) / 13);
  for (let i = 0; i < n; i++) { const a = mix(x0, x1, i / n) + 1, b = mix(x0, x1, (i + 1) / n) - 1.4; for (const s of [-1, 1]) { const z = s * half * 0.55; T.bushes(m, r, a, b, y + 0.1, z - half * 0.26, z + half * 0.26, 12); for (let k = 0; k < 2; k++) T.tree(m, r, mix(a, b, (k + 0.5) / 2), y + 0.4, z, r.range(6, 9.5)); } if (i % 3 === 1) T.bar(m, r, (a + b) / 2, y + 0.1, 0, 1.7, "leaf"); }
  T.crowd(m, r, 22, x0, x1, y + 0.1, -1.6, 1.6);
}

function utopia(fine: boolean) {
  const D = 9.3, q = lay({ L: 362.12, B: 47.46, D, seed: 11, widest: 64, rake: 23, entry: [92, 108], sheer: 21.5, edge: 13, paint: "hull-sky", stern: 9, counter: 5, from: 0.72 }, fine), { m, r, X, half } = q;
  portRows(q, 0.05, 0.74, [4, 7.6]); boatDeck(q, D + 13, 6.8, 0.03, 0.76, [0.055, 0.11, 0.165, 0.33, 0.385, 0.47, 0.53, 0.59, 0.65], "boat-yellow");
  const walk: Well = { x0: X(0), x1: X(0.255), half: 9, side: "balcony", open: true }, park: Well = { x0: X(0.36), x1: X(0.625), half: 9.4, side: "balcony" };
  const y = stack(q, 9, D + 19.8, 2.95, (i) => ({ aft: X(0.012 + i * 0.002), fore: X(0.875 - i * 0.0055), half, ra: 6, rf: 42, pa: 5, pf: 2.5, front: "windows", wells: [walk, park] }));
  // the boardwalk at the stern: the water theatre with its towers, a carousel and trees
  const by = D + 19.8; m.box("teak", X(0.01), X(0.255), by, by + 0.1, -8.9, 8.9); T.pool(m, r, by, oval(X(0.045), 0, 7.5, 6.4, 28), { up: 0.5, water: "water-deep", swimmers: 0 });
  for (const s of [-1, 1]) { T.tower(m, X(0.018), by, s * 7.4, 15, { w: 1.8, floors: 3 }); for (let i = 0; i < 7; i++) for (let k = 0; k < (fine ? 9 : 1); k++) { const a = X(0.072) + i * 1.05, z = s * (0.9 + k * 0.85); m.box(i % 2 ? "blue" : "aqua", a, a + 0.85, by, by + 0.5 + i * 0.5, fine ? z - 0.38 : 0, fine ? z + 0.38 : s * 8); if (r.chance(0.5)) m.block(r.pick(["red", "white", "yellow", "teal"] as const), a + 0.4, by + 0.5 + i * 0.5, z, 0.3, 0.8, 0.42); } }
  m.turn("red", X(0.15), 0, [[5.2, by + 4], [5.4, by + 4.6], [0, by + 7.2]], 18); m.turn("yellow", X(0.15), 0, [[5.4, by], [5.4, by + 0.4], [0, by + 0.4]], 18); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; m.rod("yellow", [X(0.15) + Math.cos(a) * 4.6, by, Math.sin(a) * 4.6], [X(0.15) + Math.cos(a) * 4.6, by + 4.2, Math.sin(a) * 4.6], 0.07); m.block(i % 2 ? "white" : "teak", X(0.15) + Math.cos(a) * 4.6, by + 1.1, Math.sin(a) * 4.6, 0.5, 0.8, 1.2, -a); } for (let i = 0; i < 5; i++) for (const s of [-1, 1]) T.tree(m, r, X(0.19) + i * 5, by, s * 6, 5.5, i % 2 === 0); T.crowd(m, r, 40, X(0.11), X(0.25), by + 0.1, -8, 8, 0.3);
  parkland(q, X(0.36), X(0.625), D + 22.7, 9.2);
  open(q, y, { aft: X(0.03), fore: X(0.74), half, ra: 6, rf: 2, pa: 5, pf: 12 }, [walk, park]);
  // the pools stand along both sides of the park
  T.gallery(m, r, X(0.34), X(0.66), y + 3.7, half + 0.4, 19.4, y, { rail: "rail-blue" });
  T.pool(m, r, y, oval(X(0.44), 14.5, 13, 3.8, 34, 3.4), { swimmers: 12 }); T.pool(m, r, y, oval(X(0.44), -14.5, 13, 3.8, 34, 3.4), { swimmers: 9 }); T.pool(m, r, y, oval(X(0.56), 14.6, 11, 3.9, 30, 2.4), { swimmers: 9, rim: "sand", water: "water-hot" }); T.splash(m, r, X(0.515), X(0.602), y, -19, -10.4);
  for (const f of [0.392, 0.5, 0.61]) m.both(() => T.tub(m, r, X(f), y, 14.4, 2.1)); m.both(() => { T.loungers(m, r, X(0.4), X(0.485), y, 19.2, 23, "z-"); T.umbrellas(m, X(0.36), X(0.65), y + 3.7, 22.6, 18, "white", "blue"); }); T.bar(m, r, X(0.352), y, 15, 3.2, "lime"); T.bar(m, r, X(0.64), y, -14, 3.4, "white");
  // the arch over the park, the three slides that twist through it and the two white frames at the sides
  m.box("teak", X(0.478), X(0.505), y + 3.5, y + 3.9, -19.5, 19.5, { under: true }); m.both(() => { m.sweep("white", spline([[X(0.35), y + 1, half + 0.6], [X(0.385), y + 9.5, half + 0.9], [X(0.42), y + 11, half + 0.9], [X(0.46), y + 5.5, half + 0.6], [X(0.49), y + 3.6, half + 0.4]], 1.5), rect(-0.5, 0.5, -0.9, 0.9)); m.sweep("white", spline([[X(0.435), y + 8, half + 0.7], [X(0.47), y + 11.5, half + 0.7], [X(0.53), y + 11.5, half + 0.7], [X(0.56), y + 7, half + 0.7], [X(0.53), y + 4.6, half + 0.6]], 1.5), rect(-0.45, 0.45, -0.7, 0.7)); });
  const st = X(0.635), sh = 17; T.tower(m, st, y, 0, sh, { w: 7, floors: 6, roof: "white" });
  T.slide(m, spline([[st - 4, y + 16.5, 2], [st - 16, y + 14, 8], [st - 28, y + 12, -4], [st - 14, y + 9.5, -11], [st - 5, y + 8, 4], [st - 22, y + 5.5, 14], [st - 12, y + 2.5, 17], [st - 4, y + 1.4, 14]], 1.4), 0.95, "yellow", { deck: y }); T.slide(m, spline([[st - 4, y + 16.5, -2], [st - 14, y + 15, -9], [st - 32, y + 13, 2], [st - 20, y + 10.5, 11], [st - 4, y + 8, -7], [st - 20, y + 5, -14], [st - 10, y + 2, -17], [st - 3, y + 1.4, -14]], 1.4), 0.95, "teal", { deck: y }); T.slide(m, spline([[st, y + 16.5, 3.6], [st + 6, y + 14, 14], [st - 6, y + 9, 13], [st + 1, y + 5, 16], [st - 8, y + 1.5, 12]], 1.2), 1.7, "red", { deck: y, other: "orange" });
  // the lounge under the funnel, with its shell of slats, and the sports deck round it
  const f0 = T.house(m, r, X(0.255), X(0.355), y, 20, 3, { roof: "teak" }); T.louvres(m, X(0.262), X(0.345), f0, 11.5, 0, 10.5, 11, { mat: "white", core: "shade", shift: -3, top: 0.62, power: 3 }); T.pipes(m, X(0.3), f0 + 9, 5.5, 13, 4, { lean: -0.34 }); T.pipes(m, X(0.3), f0 + 9, -5.5, 13, 4, { lean: -0.34 }); for (const z of [-15, 15]) T.radome(m, X(0.345), f0, z, 2.3);
  m.both((s) => { T.surf(m, r, X(0.215), y, 16.4, 20, 9.4, -1); if (s > 0) T.golf(m, r, X(0.06), X(0.115), y, 10.4, 22.6, 9); else T.ropes(m, r, X(0.06), X(0.115), y, 11, 22, { mast: "blue" }); T.climb(m, r, X(0.165), y, 14, 8, 13, 0, "teak-pale"); T.pool(m, r, y, oval(X(0.14), 16.5, 6.5, 4, 24), { swimmers: 5 }); });
  m.box("deck-grey", X(0.16), X(0.2), y + 3.2, y + 3.6, -12, 12, { under: true }); T.court(m, X(0.162), X(0.198), y + 3.6, -11, 11, { ground: "blue", inner: "teal" }); for (const s of [-1, 1]) m.rod("dark", [X(0.25), y + 9.5, s * 10.8], [X(0.05), y + 5, -s * 10.8], 0.05, 4);
  // the dry slide at the stern: two dark tubes that wind down past the cabins
  for (const s of [-1, 1]) { T.slide(m, spline([[X(0.05), y + 5, s * 5], [X(0.036), y + 4, s * 11], [X(0.022), y + 1, s * 8], ...helix(X(0.03), s * 5, 3.4, y - 3, by + 4, s * 2.6, 0, 8), [X(0.055), by + 1.4, s * 7]], 1.3), 0.8, "purple", { other: "neon-pink" }); } m.box("deck-grey", X(0.043), X(0.062), y + 3.6, y + 4, -7, 7, { under: true }); m.both(() => m.box("white", X(0.043), X(0.062), y, y + 4, 9.4, 10.4)); m.turn("purple", X(0.052), 0, [[2.6, y + 4], [3, y + 6], [2, y + 7.4], [0, y + 7.8]], 14);
  // the glazed garden at the bow, tiled in diamonds, over the bridge
  deck(m, r, { y, h: 3.2, aft: X(0.66), fore: X(0.848), half: half + 0.6, rf: 40, pf: 2.6, side: "band" }); bridge(m, { y: y - 2.95, h: 2.95, aft: X(0.7), fore: X(0.835), half, rf: 41, pf: 2.5 }, 64, X(0.745), 8); T.dome(m, X(0.76), y + 3.3, 0, 31.5, 23.4, 9.5, { round: 40, up: 8, tiles: ["shade", "white", "hull-sky", "white", "glass-roof"], square: 2.5 });
  const h2 = T.house(m, r, X(0.66), X(0.705), y + 3.2, 14, 2, { roof: "teak" }); T.mast(m, X(0.69), h2, 13); for (const z of [-9, 9]) T.radome(m, X(0.672), h2, z, 2); T.crowd(m, r, 60, X(0.35), X(0.64), y, 10, 23); T.crowd(m, r, 60, X(0.35), X(0.64), y, -23, -10); T.crowd(m, r, 40, X(0.05), X(0.25), y, 10, 22, 0.3); disc(q, X(0.92), D + 21.3, 8.5); return m;
}

function worldAmerica(fine: boolean) {
  const D = 8.9, q = lay({ L: 333.3, B: 47, D, seed: 23, widest: 58, rake: 1, entry: [58, 88], sheer: 21, edge: 13.5, paint: "white", stern: 8, counter: 3, from: 0.78 }, fine), { m, r, X, half } = q;
  portRows(q, 0.06, 0.8, [4.2, 8.4]); ribbon(m, q.s, "funnel-ink", X(0), X(1), () => D + 0.4, () => D + 1.1); boatDeck(q, D + 13.5, 6.4, 0.03, 0.8, [0.17, 0.225, 0.285, 0.345, 0.405, 0.63, 0.67, 0.715, 0.765], "boat-orange");
  const cut: Well = { x0: X(0), x1: X(0.24), half: 7.5, side: "balcony", open: true };
  const y = stack(q, 9, D + 19.9, 2.95, (i) => ({ aft: X(0.018 + (i > 6 ? (i - 6) * 0.008 : 0)), fore: X(0.955 - i * 0.0155), half, front: i ? "balcony" : "windows", ra: 5, rf: 40, pa: 6, pf: 2.2, wells: [cut], glass: "glass", bend: (x: number) => -1.7 * smooth(X(0.43), X(0.45), x) * smooth(X(0.6), X(0.58), x) }));
  // the promenade in the cut at the stern, with the long steel slide that winds down into it
  const by = D + 19.9; m.box("teak-pale", X(0.012), X(0.24), by, by + 0.1, -7.4, 7.4); for (let i = 0; i < 9; i++) T.tree(m, r, X(0.05) + i * 6.5, by, i % 2 ? 4.6 : -4.6, 5, true); T.tables(m, r, X(0.04), X(0.2), by, -3, 3); T.crowd(m, r, 30, X(0.03), X(0.23), by, -6.5, 6.5); T.slide(m, [...helix(X(0.075), 0, 3.2, y + 7, by + 2, 6.5, 0, 14)], 1, "steel", {}); m.rod("white", [X(0.075), by, 0], [X(0.075), y + 8, 0], 0.5, 10); m.both(() => m.sweep("neon-pink", [[X(0.03), by, 6.6], [X(0.03), y - 4, 6.6], [X(0.05), y, 3]], rect(-0.35, 0.35, -0.35, 0.35)));
  // the two humps of upper decks and the low middle with the pools between them
  const aftTop = stack(q, 3, y, 3, (i) => ({ aft: X(0.06 + i * 0.045), fore: X(0.455 - i * 0.02), half: half - 0.4, ra: 5, rf: 12, side: "band", wells: [{ x0: X(0.06), x1: X(0.13), half: 7, side: "none", open: true }] })), foreTop = stack(q, 4, y, 2.95, (i) => ({ aft: X(0.615 + i * 0.028), fore: X(0.815 - i * 0.018), half: half - 0.3 - i * 0.5, ra: 4, rf: 34, pf: 2.2, front: "band" }));
  open(q, y, { aft: X(0.035), fore: X(0.65), half, ra: 5, rf: 1, pf: 14, bend: (x) => -1.7 * smooth(X(0.43), X(0.45), x) * smooth(X(0.6), X(0.58), x) }, [cut]); open(q, aftTop, { aft: X(0.15), fore: X(0.415), half: half - 0.6, ra: 5, rf: 12 }); open(q, foreTop, { aft: X(0.7), fore: X(0.755), half: half - 2.4, ra: 4, rf: 14 });
  // the white line that runs over both humps
  const front = (f: number, i: number) => (half - 0.3 - i * 0.5) * (1 - Math.max(0, (X(f) - X(0.815 - i * 0.018) + 34) / 34) ** 2.2) ** (1 / 2.2) + 0.5;
  m.both(() => m.sweep("white", spline([[X(0.05), y + 0.2, half + 0.3], [X(0.1), y + 3.4, half + 0.4], [X(0.19), y + 8.6, half + 0.4], [X(0.27), y + 10.2, half + 0.4], [X(0.37), y + 8, half + 0.4], [X(0.46), y + 1.8, half + 0.2], [X(0.53), y - 0.2, half - 0.6], [X(0.6), y + 2, half + 0.2], [X(0.65), y + 8.6, half + 0.3], [X(0.695), y + 12, front(0.695, 3)], [X(0.728), y + 11, front(0.728, 3)], [X(0.755), y + 8.4, front(0.755, 2)], [X(0.778), y + 5, front(0.778, 1)], [X(0.797), y + 1.4, front(0.797, 0)]], 2.5), rect(-0.35, 0.35, -0.75, 0.75)));
  // the great pool, its screen under the funnel, curved stands of loungers and a pool on each side
  T.pool(m, r, y, spline([[X(0.475), 0, -6], [X(0.5), 0, -8], [X(0.535), 0, -5.5], [X(0.57), 0, -6.5], [X(0.585), 0, 0], [X(0.565), 0, 7], [X(0.53), 0, 5], [X(0.5), 0, 7.5], [X(0.475), 0, 5.5], [X(0.468), 0, 0]], 2, true).slice(0, -1).map(([a, , b]) => [a, b]), { swimmers: 18, up: 0.8 }); T.screen(m, X(0.448), y, 0, 15, 8, 1, 2.6);
  T.gallery(m, r, X(0.455), X(0.612), y + 3.4, half - 1.9, 17.5, y, { cloth: "dark" }); T.loungers(m, r, X(0.468), X(0.59), y, 9.5, 16.5, "z-", "dark"); T.loungers(m, r, X(0.468), X(0.59), y, -16.5, -9.5, "z+", "dark"); m.both(() => { T.tub(m, r, X(0.6), y, 8, 2.2); T.tub(m, r, X(0.6), y, 14, 2.2); }); T.umbrellas(m, X(0.47), X(0.6), y + 3.4, 20.5, 10, "white"); T.umbrellas(m, X(0.47), X(0.6), y + 3.4, -20.5, 10, "white"); T.crowd(m, r, 80, X(0.46), X(0.6), y, -17, 17);
  // the funnel: two shells of dark slats with an arch between them
  const ft = aftTop; T.house(m, r, X(0.315), X(0.41), ft, 19, 1, { roof: "deck-grey" }); for (const z of [-9.5, 9.5]) { T.louvres(m, X(0.318), X(0.4), ft + 3.1, 10.5, z, 6.6, 12, { shift: -5, power: 1.8 }); T.pipes(m, X(0.336), ft + 9, z, 10, 5, { mat: "grey", lean: -0.4, pitch: 2.4 }); } T.arches(m, X(0.33), X(0.39), ft + 3.1, () => 7, () => 7.5, 6, { mat: "funnel-ink", glass: "glass-blue" }); m.sweep("funnel-ink", [[X(0.392), ft + 3, 0], [X(0.388), ft + 10, 0], [X(0.38), ft + 16, 0]], oval(0, 0, 0.8, 1.7, 12)); T.radome(m, X(0.405), ft + 3.1, 0, 1.8);
  // the harbour: slides, a ropes course, a wall, a lighthouse, and the swing that goes out over the sea
  T.splash(m, r, X(0.165), X(0.215), ft, -17, -4, { colours: ["orange", "yellow", "red", "teal", "white", "blue"] }); T.tower(m, X(0.292), ft, 0, 13, { w: 7, roof: "orange", posts: "teak" }); const c = X(0.292);
  T.slide(m, spline([[c - 3, ft + 12.5, 2], [c - 9, ft + 11, 13], [c - 22, ft + 9, 17], [c - 30, ft + 7, 8], [c - 22, ft + 5, 2], [c - 12, ft + 3, 9], [c - 20, ft + 1.4, 14]], 1.4), 0.95, "yellow", { deck: ft }); T.slide(m, spline([[c - 3, ft + 12.5, -2], [c - 10, ft + 11.4, -13], [c - 20, ft + 10, -18], [c - 26, ft + 8, -9], [c - 17, ft + 5.5, -5], [c - 9, ft + 3, -12], [c - 16, ft + 1.4, -15]], 1.4), 0.95, "orange", { deck: ft }); T.slide(m, spline([[c - 3, ft + 9, 0], [c - 14, ft + 8, 6], [c - 25, ft + 6, -2], [c - 14, ft + 3.4, -6], [c - 8, ft + 1.3, -2]], 1.4), 1.3, "blue", { deck: ft, open: true });
  T.ropes(m, r, X(0.17), X(0.225), ft, 6, 18, { mast: "red", pad: "white", high: 9 }); m.turn("white", X(0.158), 0, [[2.2, ft], [1.5, ft + 9], [2, ft + 9.2], [2, ft + 9.6], [1.1, ft + 9.6]], 14); m.turn("lamp", X(0.158), 0, [[1, ft + 9.6], [1, ft + 11.4]], 12); m.turn("red", X(0.158), 0, [[1.6, ft + 11.4], [0, ft + 13.2]], 12); m.turn("red", X(0.158), 0, [[1.98, ft + 3], [1.75, ft + 6]], 14);
  const [sx, sz] = [X(0.262), half - 1.5]; for (const a of [-3.2, 3.2]) { m.rod("red", [sx + a, ft, sz - 3], [sx + a * 0.55, ft + 12, sz + 1.5], 0.32, 8); m.rod("red", [sx + a, ft, sz], [sx + a * 0.55, ft + 12, sz + 1.5], 0.24, 8); } m.rod("red", [sx - 2.2, ft + 12, sz + 1.5], [sx + 2.2, ft + 12, sz + 1.5], 0.35, 8); for (const a of [-1.2, 1.2]) m.rod("steel", [sx + a, ft + 12, sz + 1.5], [sx + a, ft + 5.6, sz + 7.2], 0.09, 5); m.box("yellow", sx - 1.9, sx + 1.9, ft + 5.1, ft + 5.5, sz + 6.8, sz + 7.8, { under: true }); for (const a of [-1.2, -0.4, 0.4, 1.2]) m.block("blue", sx + a, ft + 5.5, sz + 7.1, 0.5, 1, 0.4);
  // the quiet pools at the stern, on each side of the cut
  m.both(() => { T.pool(m, r, y, oval(X(0.052), 15, 4.4, 5.4, 26), { swimmers: 4 }); T.tub(m, r, X(0.087), y, 12, 2); T.loungers(m, r, X(0.07), X(0.082), y, 14, 21, "x-", "dark"); T.cabanas(m, X(0.1), 6, y + 3, 20, "white", 4); });
  // the yacht club's terrace at the front
  T.pool(m, r, foreTop, oval(X(0.725), 0, 5.5, 5, 26), { swimmers: 4 }); T.tub(m, r, X(0.744), foreTop, 7.5, 2); m.both(() => { T.cabanas(m, X(0.705), 3, foreTop, 17, "cloth", 4.4); T.loungers(m, r, X(0.708), X(0.742), foreTop, 8.5, 13.5, "z-", "dark"); }); T.house(m, r, X(0.668), X(0.7), foreTop - 2.95, 15, 1); T.mast(m, X(0.695), foreTop, 13, "funnel-ink"); m.both(() => T.radome(m, X(0.672), foreTop, 12, 1.9)); bridge(m, { y: y - 2.95, h: 2.95, aft: X(0.7), fore: X(0.835), half, rf: 40, pf: 2.2 }, 58, X(0.765), 7); return m;
}

function euribia(fine: boolean) {
  const D = 8.75, q = lay({ L: 331, B: 43, D, seed: 31, widest: 55, rake: 17, entry: [64, 96], sheer: 20.5, edge: 12.5, paint: "white", stern: 7, counter: 4, from: 0.76 }, fine), { m, r, X, half } = q;
  portRows(q, 0.06, 0.78, [4, 7.8]); const w = (k: number, a: number, b: number) => (x: number) => D + k + a * Math.sin(x * 0.055 + b) + 7 * smooth(X(0.75), X(1), x);
  ribbon(m, q.s, "funnel-ink", X(0.6), X(1), w(1.4, 1.2, 0), (x) => w(1.4, 1.2, 0)(x) + 5 * smooth(X(0.6), X(0.86), x)); ribbon(m, q.s, "teal", X(0.3), X(0.97), w(1, 0.9, 1.6), (x) => w(1, 0.9, 1.6)(x) + 2.6 * smooth(X(0.3), X(0.6), x) * smooth(X(0.97), X(0.8), x) + 0.05, 0.1); ribbon(m, q.s, "hull-azure", X(0.12), X(0.7), w(3, 1.3, 3), (x) => w(3, 1.3, 3)(x) + 1.7 * smooth(X(0.12), X(0.35), x) * smooth(X(0.7), X(0.5), x) + 0.05, 0.13);
  boatDeck(q, D + 12.5, 6.2, 0.03, 0.78, [0.1, 0.15, 0.2, 0.25, 0.4, 0.45, 0.5, 0.55, 0.6], "boat-orange");
  const inset = (x: number) => -5.4 * (smooth(X(0.09), X(0.095), x) * smooth(X(0.275), X(0.27), x) + smooth(X(0.385), X(0.39), x) * smooth(X(0.61), X(0.605), x));
  stack(q, 6, D + 18.7, 2.9, (i) => ({ aft: X(0.03 + i * 0.002), fore: X(0.872 - i * 0.006), half, ra: 3, rf: 36, pa: 9, pf: 2.8, front: "windows", bend: inset })); const y = stack(q, 4, D + 36.1, 2.9, (i) => ({ aft: X(0.042 + i * 0.001), fore: X(0.838 - i * 0.004), half: half + 0.3, ra: 3, rf: 32, pa: 9, pf: 2.8, front: "band", back: "band", side: i > 2 ? "band" : "balcony" }));
  // the tall posts that carry the upper decks over the boats
  m.both(() => { for (const f of [0.095, 0.27, 0.39, 0.605]) m.box("cloth", X(f) - 1.2, X(f) + 1.2, D + 18.7, D + 36, half - 5.4, half - 0.2); }); bridge(m, { y: D + 33.2, h: 2.9, aft: X(0.7), fore: X(0.846), half, rf: 34, pf: 2.8 }, 55, X(0.76), 7);
  open(q, y, { aft: X(0.05), fore: X(0.7), half: half + 0.3, ra: 3, rf: 1, pa: 9, pf: 14 }); const fy = stack(q, 3, y, 3, (i) => ({ aft: X(0.655 + i * 0.014), fore: X(0.82 - i * 0.02), half: half - 0.6 - i * 0.7, ra: 3, rf: 26, pf: 2.8, side: "band" })); open(q, fy, { aft: X(0.695), fore: X(0.765), half: half - 2.6, ra: 3, rf: 18 }); T.mast(m, X(0.7), fy, 14, "funnel-ink"); T.pool(m, r, fy, oval(X(0.735), 0, 6, 4.6), { swimmers: 4 }); m.both(() => { T.tub(m, r, X(0.752), fy, 8, 2); T.loungers(m, r, X(0.71), X(0.75), fy, 11, 16.5, "z-"); }); T.radome(m, X(0.68), fy, 10, 2); T.radome(m, X(0.68), fy, -10, 2);
  // the open pool with its stage and screen, and the one under the sliding glass roof
  T.pool(m, r, y, oval(X(0.535), 0, 14, 6, 36, 3), { swimmers: 16, up: 0.8 }); T.screen(m, X(0.475), y, 0, 14, 7.6, 1, 2.6); m.both(() => { T.tub(m, r, X(0.587), y, 4, 2.2); T.tub(m, r, X(0.587), y, 9.4, 2.2); T.loungers(m, r, X(0.495), X(0.58), y, 8.4, 15.4, "z-"); }); T.gallery(m, r, X(0.468), X(0.655), y + 3.4, half, 16.4, y);
  T.pool(m, r, y, oval(X(0.63), 0, 6.5, 5.5, 26, 3), { swimmers: 6 }); T.arches(m, X(0.603), X(0.657), y + 3.2, () => 15.5, () => 5, 6, { power: 4 }); T.crowd(m, r, 90, X(0.475), X(0.6), y, -16, 16);
  // the funnel: a long shell of dark slats on each side, open in the middle
  const h1 = T.house(m, r, X(0.255), X(0.455), y, 18.5, 2, { roof: "deck-grey" }); for (const z of [-8.8, 8.8]) { T.louvres(m, X(0.262), X(0.352), h1, 10.5, z, 6, 12, { shift: 1, power: 1.9 }); T.louvres(m, X(0.352), X(0.44), h1, 9.5, z, 6, 11, { shift: -1, power: 1.9 }); T.pipes(m, X(0.32), h1 + 7, z, 9, 5, { mat: "steel", lean: -0.3 }); } T.arches(m, X(0.28), X(0.425), h1, () => 6, () => 6, 9, { mat: "funnel-ink", glass: "glass-blue" });
  // the water park aft: a tower of slides, a rope bridge across it and a splash garden
  const c = X(0.225); T.tower(m, c, y, 0, 13.5, { w: 7, roof: "teal", posts: "teak" }); T.slide(m, spline([[c - 3, y + 13, 2], [c - 10, y + 11.6, 12], [c - 24, y + 9.6, 16], [c - 33, y + 7.6, 6], [c - 24, y + 5.6, 1], [c - 13, y + 3.2, 10], [c - 22, y + 1.4, 14]], 1.4), 0.95, "aqua", { deck: y, other: "teal" }); T.slide(m, spline([[c - 3, y + 13, -2], [c - 10, y + 11.8, -12], [c - 22, y + 10, -17], [c - 31, y + 8, -8], [c - 20, y + 5.6, -4], [c - 11, y + 3, -11], [c - 20, y + 1.4, -15]], 1.4), 0.95, "purple", { deck: y, other: "pink" }); T.slide(m, spline([[c - 3, y + 9.5, 0], [c - 18, y + 8.4, 4], [c - 28, y + 6, -4], [c - 16, y + 3.4, -5], [c - 9, y + 1.4, 0]], 1.4), 1.2, "yellow", { deck: y, open: true });
  T.splash(m, r, X(0.11), X(0.155), y, 1, 15, { colours: ["teal", "yellow", "purple", "orange", "aqua", "pink"] }); T.ropes(m, r, X(0.112), X(0.15), y, -17, -4, { mast: "teak", pad: "teal", high: 10 }); T.pool(m, r, y, oval(X(0.076), 0, 5, 9, 28), { swimmers: 7 }); m.both(() => { T.tub(m, r, X(0.076), y, 13, 2.2); T.loungers(m, r, X(0.055), X(0.066), y, 2, 18, "x-"); T.cabanas(m, X(0.17), 4, y, 19, "white", 4.4); }); T.crowd(m, r, 50, X(0.06), X(0.25), y, -18, 18, 0.35); disc(q, X(0.93), D + 20.6, 7); return m;
}

/** A funnel that ends in two wings, in red, white and blue. */
function winged(q: Yard, x: number, y: number, h: number) {
  const { m } = q;
  const cut = steps(3), rows = steps(8).map((t, k) => { const [a, b] = [Math.acos(0.32 - (k - 4) * 0.12), Math.acos(0.05 - (k - 4) * 0.12)], side = [...cut.map((c) => c * a), ...cut.slice(1).map((c) => mix(a, b, c)), ...steps(6).slice(1).map((c) => mix(b, Math.PI, c))]; return [...side, ...side.slice(0, -1).reverse().map((g) => 2 * Math.PI - g)].map((g): V3 => [x - 6.5 * t ** 1.3 + Math.cos(g) * (8.2 - 3.6 * t ** 0.7), y + h * 0.78 * t, Math.sin(g) * (6.6 - 3.4 * t ** 0.7)]); });
  m.sheet((_, i) => { const c = Math.min(i, 23 - i); return c < 3 ? "funnel-red" : c < 6 ? "white" : "funnel-blue"; }, rows, ([, cy]) => [x - 5 * ((cy - y) / h), cy, 0]);
  m.both((s) => { const root: V3 = [x - 6.4, y + h * 0.74, 1], tip: V3 = [x - 11.5, y + h, 12.5], wing = (t: number): V3[] => { const [cx, cy, cz] = [mix(root[0], tip[0], t), mix(root[1], tip[1], t ** 1.35), mix(root[2], tip[2], t)], [a, b] = [mix(4.8, 4.2, t), mix(2.5, 1.1, t)]; return steps(16, 0, Math.PI * 2).map((g): V3 => [cx + Math.cos(g) * a, cy + Math.sin(g) * b, cz]); }; const all = steps(8).map(wing); m.sheet((k, i) => (k > 6 ? "black" : i < 8 ? "funnel-red" : s ? "funnel-blue" : "white"), all, ([, , cz]) => [mix(root[0], tip[0], cz / 12.5), mix(root[1], tip[1], (cz / 12.5) ** 1.35), cz]); const e = all[8]; for (let i = 1; i < 15; i++) m.quad("black", e[0], e[i], e[i + 1], e[i + 1], [0, 0, 1]); });
  m.turn("funnel-red", x + 1.5, 0, [[2.4, y + h * 0.4], [2.2, y + h * 0.78], [0, y + h * 0.84]], 14);
}

function jubilee(fine: boolean) {
  const D = 8.8, q = lay({ L: 344.5, B: 42, D, seed: 41, widest: 52, rake: 24, entry: [84, 104], sheer: 20.5, edge: 13, paint: "white", stern: 9, counter: 4, from: 0.74 }, fine), { m, r, X, half } = q;
  const sweep = (x: number) => D + 1 + 19.2 * smooth(X(0.42), X(0.96), x) ** 0.8; ribbon(m, q.s, "hull-cobalt", X(0.43), X(1), () => D + 0.4, sweep); ribbon(m, q.s, "red", X(0.3), X(1), (x) => sweep(x) + 0.35, (x) => sweep(x) + 1.25, 0.09); portRows(q, 0.05, 0.62, [4.4, 8.4]);
  boatDeck(q, D + 13, 6, 0.03, 0.8, [0.12, 0.172, 0.224, 0.276, 0.45, 0.502, 0.554, 0.606], "boat-orange");
  const y = stack(q, 10, D + 19, 2.95, (i) => ({ aft: X(0.028 + i * 0.0062), fore: X(0.905 - i * 0.0125), half, ra: 7, rf: 40, pa: 4, pf: 2.4, front: i > 7 ? "band" : i ? "balcony" : "windows", rail: "rail-glass", breaks: [{ x0: X(0.36), x1: X(0.385), side: "band", skin: "dark" as Mat }, ...(i > 2 ? [{ x0: X(0.09), x1: X(0.11), side: "wall" as Side, skin: "red" as Mat }] : [])] }));
  bridge(m, { y: D + 42.6, h: 2.95, aft: X(0.7), fore: X(0.807), half, rf: 40, pf: 2.4 }, 52, X(0.71), 7);
  open(q, y, { aft: X(0.09), fore: X(0.785), half, ra: 7, rf: 38, pf: 2.4 });
  // the beach pool amidships, with its stage and screen, the galleries round it and the pool under the forward terraces
  T.pool(m, r, y, oval(X(0.665), 0, 12, 6, 34, 2.6), { swimmers: 16, up: 0.8 }); T.screen(m, X(0.612), y, 0, 13, 7.5, 1, 2.6); T.gallery(m, r, X(0.605), X(0.715), y + 3.5, half, 14.5, y); m.both(() => { T.tub(m, r, X(0.71), y, 5, 2.2); T.loungers(m, r, X(0.632), X(0.7), y, 8.6, 13.8, "z-"); T.umbrellas(m, X(0.62), X(0.71), y + 3.5, 19.5, 9, "red", "white"); }); T.bar(m, r, X(0.705), y, 0, 2.8, "red"); T.crowd(m, r, 80, X(0.62), X(0.71), y, -14, 14);
  const f = T.house(m, r, X(0.715), X(0.752), y, 17, 2, { roof: "teak" }); T.mast(m, X(0.735), f, 13); T.pool(m, r, y, oval(X(0.768), 0, 3.6, 5), { swimmers: 3 }); for (const z of [-10, 10]) T.radome(m, X(0.722), f, z, 2.1); m.both(() => { T.cabanas(m, X(0.757), 2, y, 15, "cloth", 4.4); for (const g of [0.7]) { m.turn("white", X(g), 17.5, [[1.9, y], [1.7, y + 11], [1.3, y + 11.1]], 14); m.turn("red", X(g), 17.5, [[1.86, y + 7.5], [1.83, y + 8.5]], 14); } });
  // the playground: the coaster all the way round, the slides aft of the funnel, splash garden, ropes, golf and court
  const p = T.house(m, r, X(0.15), X(0.595), y, half - 1.6, 1, { roof: "deck-blue", round: 9 }); winged(q, X(0.425), p, 21);
  const z = half - 3.2, track = spline([[X(0.57), p + 5, 8], [X(0.592), p + 8, 0], [X(0.575), p + 9.5, -9], [X(0.52), p + 7, -z], [X(0.45), p + 4.2, -z], [X(0.37), p + 6.5, -z], [X(0.3), p + 4, -z], [X(0.23), p + 6, -z], [X(0.178), p + 10.5, -z + 3], [X(0.158), p + 11, -4], [X(0.172), p + 8, 6], [X(0.215), p + 5, 7], [X(0.235), p + 4, 13], [X(0.27), p + 5.5, z], [X(0.34), p + 7.5, z], [X(0.42), p + 4.4, z], [X(0.49), p + 6.5, z], [X(0.54), p + 4, z - 3]], 1.5, true); T.coaster(m, track, p, { cars: [0.22, 0.71] });
  const c = X(0.345); T.tower(m, c, p, 0, 12.5, { w: 7, roof: "yellow" }); T.slide(m, spline([[c - 3, p + 12, 2], [c - 8, p + 11, 10], [c - 18, p + 9, 13], [c - 24, p + 7, 5], [c - 15, p + 5, 1], [c - 8, p + 3, 7], [c - 16, p + 1.4, 11]], 1.3), 0.95, "yellow", { deck: p, other: "orange" }); T.slide(m, spline([[c - 3, p + 12, -2], [c - 9, p + 11, -10], [c - 20, p + 9, -13], [c - 26, p + 7, -5], [c - 16, p + 4.6, -2], [c - 9, p + 2.6, -8], [c - 17, p + 1.4, -12]], 1.3), 0.95, "aqua", { deck: p }); T.slide(m, spline([[c - 3, p + 8.5, 0], [c - 14, p + 7, 3], [c - 24, p + 4, 0], [c - 30, p + 1.6, 0]], 1.3), 1.1, "red", { deck: p, open: true }); T.splash(m, r, X(0.215), X(0.262), p, -12, 3, { colours: ["red", "yellow", "blue", "white", "teal", "orange"] });
  T.court(m, X(0.165), X(0.21), p, -11.5, 3, {}); T.golf(m, r, X(0.5), X(0.57), p, 3, 13, 6); T.ropes(m, r, X(0.485), X(0.555), p, -12, 0, { mast: "blue", pad: "red", high: 8 }); m.turn("white", X(0.275), 10, [[1.9, p], [1.6, p + 12], [1.2, p + 12.1]], 14); m.turn("red", X(0.275), 10, [[1.74, p + 8.5], [1.72, p + 9.4]], 14); T.crowd(m, r, 60, X(0.17), X(0.58), p, -13, 13, 0.3);
  // the pool at the stern, on its terraces
  T.pool(m, r, y, oval(X(0.115), 0, 4.2, 7.5, 26), { swimmers: 6 }); m.both(() => { T.tub(m, r, X(0.112), y, 12, 2); T.loungers(m, r, X(0.093), X(0.102), y, 1, 15, "x-"); T.loungers(m, r, X(0.135), X(0.149), y, 3, 17, "x-"); }); disc(q, X(0.93), D + 20.6, 7); return m;
}

function panorama(fine: boolean) {
  const D = 8.25, q = lay({ L: 323, B: 37.2, D, seed: 53, widest: 48, rake: 23, entry: [78, 100], sheer: 19.5, edge: 12, paint: "white", stern: 8, counter: 5, from: 0.75, winches: true }, fine), { m, r, X, half } = q;
  const sweep = (x: number) => D + 1 + 17 * smooth(X(0.5), X(0.97), x) ** 0.8; ribbon(m, q.s, "hull-cobalt", X(0.51), X(1), () => D + 0.4, sweep); ribbon(m, q.s, "red", X(0.36), X(1), (x) => sweep(x) + 0.3, (x) => sweep(x) + 1.1, 0.09); portRows(q, 0.05, 0.66, [4, 7.8]);
  boatDeck(q, D + 12, 5.8, 0.03, 0.8, [0.16, 0.215, 0.27, 0.36, 0.415, 0.47, 0.56, 0.615, 0.67], "boat-orange", 4, 13);
  const bulge = (x: number) => 1.6 * smooth(X(0.3), X(0.34), x) * smooth(X(0.62), X(0.58), x), y = stack(q, 6, D + 17.8, 2.9, (i) => ({ aft: X(0.045 + i * 0.011), fore: X(0.892 - i * 0.0155), half, ra: 6, rf: 34, pa: 4.5, pf: 2.3, bend: i > 3 ? bulge : undefined, front: "band" })); bridge(m, { y: D + 26.5, h: 2.9, aft: X(0.7), fore: X(0.853), half, rf: 34, pf: 2.3 }, 48, X(0.76), 6);
  open(q, y, { aft: X(0.105), fore: X(0.8), half, ra: 6, rf: 32, bend: bulge }); const fy = stack(q, 4, y, 2.9, (i) => ({ aft: X(0.6 + i * 0.012), fore: X(0.8 - i * 0.018), half: half - i * 0.5, ra: 4, rf: 32, pf: 2.3, front: "band" }));
  // the lido between the two houses
  T.pool(m, r, y, oval(X(0.505), 0, 10, 5, 32, 2.8), { swimmers: 14, up: 0.8 }); T.screen(m, X(0.585), y, 0, 12, 7, -1, 2.6); T.gallery(m, r, X(0.42), X(0.6), y + 3.4, half + 1.4, 13, y); m.both(() => { T.tub(m, r, X(0.462), y, 4.4, 2.1); T.loungers(m, r, X(0.475), X(0.565), y, 7.4, 12.4, "z-"); T.umbrellas(m, X(0.43), X(0.59), y + 3.4, 18, 12, "blue", "white"); }); T.bar(m, r, X(0.435), y, -6, 2.8, "red", "yellow"); T.bar(m, r, X(0.435), y, 6, 2.8, "teal", "blue"); T.crowd(m, r, 80, X(0.43), X(0.58), y, -13, 13);
  // the forward roof: water slides, tubs and the quiet garden
  open(q, fy, { aft: X(0.638), fore: X(0.744), half: half - 2, ra: 4, rf: 24, floor: "teak" }); const c = X(0.665); T.tower(m, c, fy, 0, 9.5, { w: 6, roof: "red" }); T.slide(m, spline([[c - 3, fy + 9, 1.6], [c - 9, fy + 8.4, 10], [c - 20, fy + 7.4, 17], [c - 30, fy + 5.4, 19.5], [c - 34, fy + 3, 12], [c - 25, fy - 1, 9], [c - 30, fy - 6, 5], [c - 34, y + 3.8, 9]], 1.3), 0.95, "red", { other: "yellow" }); T.slide(m, spline([[c - 3, fy + 9, -1.6], [c - 10, fy + 8.4, -9], [c - 20, fy + 7, -16], [c - 30, fy + 5, -19], [c - 35, fy + 2.4, -12], [c - 25, fy - 2, -8], [c - 33, fy - 7, -7], [c - 34, y + 3.8, -10]], 1.3), 1.4, "blue", { other: "aqua" }); T.splash(m, r, X(0.678), X(0.7), fy, -9, 9); T.mast(m, X(0.712), fy, 12); m.both(() => { T.tub(m, r, X(0.727), fy, 6, 2); T.loungers(m, r, X(0.708), X(0.735), fy, 9, 14, "z-"); T.radome(m, X(0.652), fy, 13, 2); });
  // the funnel, and the pedal cars that ride round the sports deck on their hanging rail
  const p = T.house(m, r, X(0.125), X(0.405), y, half - 1, 2, { roof: "deck-blue", round: 9 }); winged(q, X(0.285), p, 20); const z = half - 2.6; T.skyride(m, spline([[X(0.4), p + 7, 0], [X(0.392), p + 7, z - 4], [X(0.36), p + 7, z], [X(0.25), p + 7, z], [X(0.16), p + 7, z], [X(0.135), p + 7, z - 5], [X(0.13), p + 7, 0], [X(0.135), p + 7, 5 - z], [X(0.16), p + 7, -z], [X(0.25), p + 7, -z], [X(0.36), p + 7, -z], [X(0.392), p + 7, 4 - z]], 1.6, true), p, { n: 9, car: ["red", "yellow", "blue"] });
  T.court(m, X(0.15), X(0.205), p, -10.5, 1.5, {}); T.golf(m, r, X(0.15), X(0.215), p, 3.5, 13, 9); T.ropes(m, r, X(0.33), X(0.385), p, -11, 0, { mast: "blue", pad: "yellow", high: 6 }); T.court(m, X(0.33), X(0.375), p, 2, 12, { ground: "red", inner: "deck-red", net: 3 }); for (let i = 0; i < 6; i++) m.block(i % 2 ? "teal" : "orange", X(0.225) + (i % 3) * 3, p, i < 3 ? -9 : 9, 1.6, 0.8, 2.6); T.crowd(m, r, 50, X(0.14), X(0.39), p, -12, 12, 0.3);
  T.pool(m, r, y, oval(X(0.113), 0, 3, 5.4), { swimmers: 4 }); T.radome(m, X(0.4), p, 9, 2.1); T.radome(m, X(0.4), p, -9, 2.1); return m;
}

function encore(fine: boolean) {
  const D = 8.7, q = lay({ L: 333.44, B: 41.4, D, seed: 61, widest: 48.13, rake: 13, entry: [64, 92], sheer: 19, edge: 12, paint: "white", stern: 6, counter: 3, from: 0.78 }, fine), { m, r, X, half } = q;
  const wave = (k: number) => (x: number) => D + 1.2 + k + 2.2 * Math.sin(x * 0.045 + 0.4) + 1.3 * Math.sin(x * 0.1 + k * 0.25) + 7 * smooth(X(0.8), X(1), x); (["red", "orange", "yellow", "green", "blue"] as const).forEach((mat, i) => { ribbon(m, q.s, mat, X(0.1 + i * 0.012), X(0.985), (x) => Math.max(D + 0.45, wave(i * 1.15)(x)), (x) => Math.max(D + 0.5, wave(i * 1.15)(x) + 1.17 * smooth(X(0.1), X(0.2), x)), 0.07 + i * 0.012); }); portRows(q, 0.06, 0.78, [8.6]);
  boatDeck(q, D + 12, 6.2, 0.03, 0.82, [0.16, 0.215, 0.27, 0.325, 0.38, 0.52, 0.575, 0.63], "boat-orange");
  const y = stack(q, 10, D + 18.2, 2.9, (i) => ({ aft: X(0.03 + i * 0.0075), fore: X(0.868 - i * 0.0035), half, ra: 3, rf: 22, pa: 8, pf: 3.4, front: "windows", breaks: [{ x0: X(0.1), x1: X(0.125), side: "wall" }] })); bridge(m, { y: D + 41.4, h: 2.9, aft: X(0.75), fore: X(0.848), half, rf: 22, pf: 3.4 }, 48.13, X(0.79), 6);
  // two storeys of glass round the sides, and the open pool between them
  deck(m, r, { y, h: 3.1, aft: X(0.105), fore: X(0.84), half: half + 0.8, ra: 3, rf: 20, pa: 8, pf: 3.4, side: "band", wells: [{ x0: X(0.475), x1: X(0.66), half: 15.5, side: "band" }] }); const t = y + 3.1; open(q, t, { aft: X(0.105), fore: X(0.835), half: half + 0.8, ra: 3, rf: 20, pa: 8, pf: 3.4 }, [{ x0: X(0.475), x1: X(0.66), half: 15.5 }]);
  T.pool(m, r, y, oval(X(0.545), 0, 9, 5, 30, 3), { swimmers: 12, up: 0.8 }); T.pool(m, r, y, oval(X(0.61), 0, 6, 5, 26), { swimmers: 7, up: 0.8 }); T.screen(m, X(0.65), y, 0, 13, 7, -1, 2.4); m.both(() => { T.tub(m, r, X(0.578), y, 5, 2.2); T.tub(m, r, X(0.5), y, 9, 2.2); T.loungers(m, r, X(0.485), X(0.635), y, 11.5, 14.8, "z-"); T.loungers(m, r, X(0.485), X(0.65), t, 16.4, 21, "z-"); T.umbrellas(m, X(0.49), X(0.65), t, 18.6, 11, "blue", "white"); }); T.crowd(m, r, 80, X(0.48), X(0.65), y, -11, 11);
  // the slides: one makes a loop out over the side, one is a race for two
  const c = X(0.462); T.tower(m, c, t, 0, 15, { w: 7.5, roof: "blue" }); const o = half + 0.8, ring = helix(c + 12, o + 1.5, 4.6, t + 8.5, t + 4.5, 1.6, Math.PI, 12, 1.05); T.slide(m, spline([[c + 3, t + 14.4, 3], [c + 6, t + 12.5, 12], ...ring.filter((_, i) => i % 2 === 0), [c + 18, t + 3, o - 4], [c + 10, t + 2.2, 17], [c + 4, t + 1.4, 17]], 1.1), 0.95, "blue", { other: "aqua", deck: t, every: 9 });
  for (const k of [0, 2.2]) T.slide(m, spline([[c + 3, t + 14.4, -2 - k], [c + 8, t + 12.6, -14 - k * 0.5], [c + 22, t + 10, -20 - k], [c + 38, t + 7.4, -20 - k], [c + 46, t + 5, -15 - k * 0.4], [c + 36, t + 3, -17 + k], [c + 22, t + 1.5, -19 + k]], 1.3), 0.9, k ? "lime" : "teal", { deck: t }); T.splash(m, r, X(0.435), X(0.453), t, -9, 9, { ground: "aqua" });
  // the race track, on two levels round the funnel and out over both sides
  const base = T.house(m, r, X(0.31), X(0.43), t, 11, 2, { roof: "deck-grey" }), k = o - 1.2; T.louvres(m, X(0.34), X(0.41), base, 8, 0, 7, 6, { mat: "hull-navy", core: "funnel-blue", top: 0.75, power: 3 }); T.pipes(m, X(0.375), base + 6, 3, 8, 5, { mat: "hull-navy", lean: -0.12 }); T.pipes(m, X(0.375), base + 6, -3, 8, 5, { mat: "hull-navy", lean: -0.12 });
  const road = spline([[X(0.44), t + 5.2, 0], [X(0.436), t + 5.2, 11], [X(0.41), t + 5.2, k], [X(0.35), t + 5, k + 1.6], [X(0.29), t + 4.4, k - 1], [X(0.262), t + 3, 11], [X(0.235), t + 1.6, 14], [X(0.205), t + 1, k], [X(0.165), t + 1, k - 1], [X(0.15), t + 1, 8], [X(0.175), t + 1, 0], [X(0.15), t + 1, -8], [X(0.165), t + 1, 1 - k], [X(0.21), t + 1.4, -k], [X(0.25), t + 2.6, -13], [X(0.285), t + 4, 1 - k], [X(0.35), t + 5, -k - 1.6], [X(0.41), t + 5.2, -k], [X(0.436), t + 5.2, -11]], 1.8, true); T.raceway(m, r, road, t, { wide: 5, karts: 10 }); m.box("deck-grey", X(0.215), X(0.255), t + 3.4, t + 3.7, -8, 8, { under: true }); T.crowd(m, r, 22, X(0.217), X(0.253), t + 3.7, -7, 7); m.both(() => m.box("white", X(0.22), X(0.224), t, t + 3.5, 7, 7.8));
  // the maze for laser tag at the stern, and the two white balls
  m.box("dark", X(0.112), X(0.142), t, t + 0.1, -16, 16); for (let i = 0; i < 26; i++) m.block(r.pick(["purple", "neon-blue", "neon-pink", "grey", "teal"] as const), r.range(X(0.115), X(0.14)), t + 0.1, r.range(-15, 15), r.range(0.4, 3), r.range(1.2, 2.6), 0.5, r.range(0, 3)); for (const s of [-1, 1]) { T.radome(m, X(0.13), t, s * 17.5, 2.6, 4); T.radome(m, X(0.3), t, s * 8, 2.4, 6); T.radome(m, X(0.68), t, s * 13, 2.4, 4); }
  // the private court and terraces at the front, under a glass roof
  const hv = T.house(m, r, X(0.675), X(0.815), t, half - 1.5, 2, { roof: "teak", round: 5 }); T.arches(m, X(0.69), X(0.72), hv, () => 9, () => 4.4, 5, { power: 4 }); T.pool(m, r, hv, oval(X(0.705), 0, 3.6, 4), { swimmers: 3 }); T.tub(m, r, X(0.745), hv, 6, 2); T.tub(m, r, X(0.745), hv, -6, 2); m.both(() => { T.cabanas(m, X(0.735), 4, hv, 15, "cloth", 4.4); T.loungers(m, r, X(0.755), X(0.8), hv, 3, 12, "x+"); }); T.mast(m, X(0.725), hv, 11); disc(q, X(0.94), D + 19.2, 6.5); return m;
}

function aqua(fine: boolean) {
  const D = 8.7, q = lay({ L: 321.9, B: 41, D, seed: 71, widest: 47, rake: 0.5, entry: [48, 84], sheer: 18, edge: 11.5, paint: "white", stern: 16, counter: 6, from: 0.8, winches: true }, fine), { m, r, X, half } = q;
  const band = (mat: Mat, a: number, b: number, lo: number, hi: number, ph: number, k: number) => ribbon(m, q.s, mat, X(a), X(b), (x) => D + lo + 1.2 * Math.sin(x * 0.07 + ph) + 2 * smooth(X(0.82), X(1), x), (x) => D + lo + 1.2 * Math.sin(x * 0.07 + ph) + 2 * smooth(X(0.82), X(1), x) + (hi - lo) * Math.sin(Math.PI * (x - X(a)) / (X(b) - X(a))) + 0.03, 0.06 + k * 0.012);
  ([["aqua", 0.5, 1, 1.8, 11, 0], ["pink", 0.6, 0.97, 2, 7.5, 1], ["orange", 0.74, 1, 4.5, 11, 2], ["purple", 0.4, 0.72, 1.6, 7, 3], ["yellow", 0.55, 0.8, 4.5, 8.4, 4], ["teal", 0.18, 0.5, 1.7, 7.4, 1.4], ["pink", 0.1, 0.36, 2, 6.6, 4.4], ["orange", 0.05, 0.25, 3.2, 8, 0.6], ["aqua", 0.02, 0.16, 1.8, 6, 2], ["hull-azure", 0.8, 0.98, 1.8, 6, 3.4]] as const).forEach(([mat, a, b, lo, hi, ph], i) => { band(mat, a, b, lo, hi, ph, i); });
  boatDeck(q, D + 11.5, 5.8, 0.06, 0.84, [0.27, 0.32, 0.42, 0.47, 0.66, 0.72, 0.77], "boat-hull"); // the wide open promenade over the boats, with a pool on each side that ends in glass
  const p = D + 17.3; open(q, p, { aft: X(0.012), fore: X(0.86), half: half + 2.4, ra: 22, rf: 10, pa: 2.6 }); m.both(() => { T.pool(m, r, p, rect(X(0.27), X(0.31), half - 2, half + 1.8), { swimmers: 5, up: 1 }); T.loungers(m, r, X(0.17), X(0.262), p, half - 2.6, half + 1.4, "z+"); T.loungers(m, r, X(0.33), X(0.42), p, half - 2.6, half + 1.4, "z+"); T.umbrellas(m, X(0.18), X(0.42), p, half + 0.6, 14, "white"); T.tables(m, r, X(0.44), X(0.6), p, half - 2.4, half + 1.8, "teal"); });
  const y = stack(q, 9, p, 2.95, (i) => ({ aft: X(0.075 + i * 0.006), fore: X(0.9 - i * 0.0125), half: half - 2.8, ra: 16, rf: 34, pa: 2.8, pf: 2.2, front: "band" })); bridge(m, { y: p + 14.7, h: 2.95, aft: X(0.75), fore: X(0.84), half: half - 2.8, rf: 34, pf: 2.2 }, 47, X(0.765), 6);
  deck(m, r, { y, h: 3, aft: X(0.125), fore: X(0.8), half: half - 2.2, ra: 16, rf: 34, pa: 2.8, pf: 2.2, side: "band", glass: "black", wells: [{ x0: X(0.555), x1: X(0.63), half: 13, side: "none" }] }); const t = y + 3; open(q, t, { aft: X(0.12), fore: X(0.79), half: half - 1.9, ra: 16, rf: 33, pa: 2.8, pf: 2.2 }, [{ x0: X(0.555), x1: X(0.63), half: 13 }]);
  T.pool(m, r, y, oval(X(0.592), 0, 8.6, 5.4, 32, 4), { swimmers: 13, up: 0.9 }); m.both(() => { T.tub(m, r, X(0.622), y, 9, 2); T.tub(m, r, X(0.563), y, 9, 2); T.loungers(m, r, X(0.555), X(0.64), t, 13.6, 17.4, "z-"); T.umbrellas(m, X(0.55), X(0.65), t, 15.5, 8, "blue"); }); T.crowd(m, r, 60, X(0.558), X(0.627), y, -11, 11);
  // the glazed shell of the funnel, and the hybrid slide that is a coaster round it
  const b = T.house(m, r, X(0.3), X(0.535), t, 13, 1, { roof: "white", round: 3 }); const shell = (s: 1 | -1) => { const rows = steps(8).map((v) => steps(26).map((u): V3 => { const h = 15 * Math.sin(Math.PI * Math.min(1, 0.09 + u * 0.95)) ** 0.62 * (u < 0.5 ? 1 : 1 - 0.25 * (u - 0.5)); return [mix(X(0.52), X(0.31), u), b + h * v, s * (9.5 - 4.6 * v ** 1.6) * (0.35 + 0.65 * Math.sin(Math.PI * (0.06 + 0.88 * u)) ** 0.5)]; })); return rows; };
  const sh = shell(1); m.both(() => { m.sheet((v, u) => ((u + v) % 7 === 0 ? "hull-azure" : "glass-blue"), sh, ([x, h]) => [x, h, 0], true); if (fine) { for (let i = 0; i < 26; i += 2) for (const w of [1, -1]) { const l: V3[] = []; for (let v = 0; v <= 8; v++) { const u = i + w * v; if (u >= 0 && u <= 26) l.push([sh[v][u][0], sh[v][u][1], sh[v][u][2] + 0.08]); } if (l.length > 1) m.tube("white", l, 0.11, 4); } } m.tube("white", sh[8], 0.35, 8); m.tube("white", sh[0], 0.3, 8); }); m.sheet("deck-grey", [sh[8], sh[8].map(([x, h, z]): V3 => [x, h, -z])], [X(0.4), b, 0]); T.pipes(m, X(0.455), b + 12, 2.5, 6, 5, { mat: "black", lean: -0.1 }); T.pipes(m, X(0.455), b + 12, -2.5, 6, 5, { mat: "black", lean: -0.1 });
  const c = X(0.29); T.tower(m, c, t, 0, 15.5, { w: 8, posts: "white" }); const z = half - 3.6; T.slide(m, spline([[c + 3, t + 15.4, 3], [X(0.33), t + 13.6, 12], [X(0.37), t + 10, z], [X(0.42), t + 7.4, z + 1], [X(0.47), t + 9, z], [X(0.53), t + 6.6, z - 2], [X(0.555), t + 6, 5], [X(0.55), t + 5.6, -7], [X(0.52), t + 7.4, 1 - z], [X(0.46), t + 5, -z - 1], [X(0.4), t + 7, -z], [X(0.35), t + 4.4, -z - 1], [X(0.3), t + 5, -z], [X(0.262), t + 3.4, -9], [X(0.255), t + 2, 1]], 1.4), 1.35, "aqua", { deck: t, every: 7 }); T.slide(m, spline([[c - 3, t + 15.4, 3], [c - 9, t + 14.4, 12], [c - 1, t + 13, 19.5], [c + 9, t + 11, 15], [c + 4, t + 9.4, 8], [c - 8, t + 7.6, 12], [c - 6, t + 5, 18], [c - 4, t + 2.4, 13]], 1.3), 1, "teal", { deck: t });
  // the dry slides that wind down the ship's side, ten storeys to the promenade
  m.both((s) => T.slide(m, spline([[c, t + 8, 5], [c + 2, t + 5, 15], ...helix(c + 2, half + 0.4, 2.7, t - 1, p + 3.4, 4.2 * s, -1.57, 8), [c + 7, p + 1.4, half - 0.5]], 1), 0.8, "teal", { other: "aqua" }));
  // the splash garden forward, the mast, and the court and tables aft
  T.splash(m, r, X(0.69), X(0.735), t, -11, 11, { ground: "water-hot", colours: ["yellow", "orange", "teal", "lime", "blue", "pink"] }); const mh = T.house(m, r, X(0.645), X(0.68), t, 9, 2, { roof: "white" }); for (const s of [-1, 1]) T.radome(m, X(0.655), mh, s * 4.6, 2.3, 2); const fh = T.house(m, r, X(0.742), X(0.772), t, 11, 1, { round: 3 }); m.sweep("white", spline([[X(0.785), t + 1, 0], [X(0.775), t + 8, 0], [X(0.755), t + 12.5, 0], [X(0.735), t + 14, 0]], 1.5), oval(0, 0, 2.6, 1.1, 12).map(([a, d]) => [a, d])); T.mast(m, X(0.748), fh + 6, 9, "white", 0.1); m.both(() => { T.loungers(m, r, X(0.69), X(0.765), t, 13, 17, "z-"); T.umbrellas(m, X(0.69), X(0.76), t, 15, 8, "blue"); });
  T.court(m, X(0.215), X(0.25), t, -12, 12, { ground: "purple", inner: "neon-blue" }); T.tables(m, r, X(0.14), X(0.2), t, -15, -3, "red"); T.tables(m, r, X(0.14), X(0.2), t, 3, 15, "red"); T.bar(m, r, X(0.17), t, 0, 3, "cloth"); const ah = T.house(m, r, X(0.185), X(0.21), t, 5, 1); T.mast(m, X(0.197), ah, 11, "white", 0.2); for (const s of [-1, 1]) T.radome(m, X(0.205), ah, s * 3.6, 1.7); T.crowd(m, r, 60, X(0.13), X(0.77), t, -17, 17); T.crowd(m, r, 60, X(0.1), X(0.6), p, half - 2.4, half + 2); return m;
}

function starPrincess(fine: boolean) {
  const D = 8.6, q = lay({ L: 345.3, B: 47.2, D, seed: 83, widest: 54, rake: 21, entry: [76, 104], sheer: 20.5, edge: 13, paint: "white", stern: 9, counter: 4, from: 0.77 }, fine), { m, r, X, half } = q;
  waves(q, 0.62); portRows(q, 0.05, 0.76, [4.6, 8.4]); boatDeck(q, D + 13, 6.4, 0.03, 0.8, [0.09, 0.14, 0.19, 0.24, 0.42, 0.48, 0.54, 0.6], "boat-yellow");
  const y = stack(q, 9, D + 19.4, 2.95, (i) => ({ aft: X(0.035 + i * 0.003), fore: X(0.885 - i * 0.011), half, ra: 5, rf: 38, pa: 7, pf: 2.6, front: "band", rail: "rail-blue", wells: [{ x0: X(0), x1: X(0.075), half: 6.5, side: "band", open: true }], breaks: [{ x0: X(0.155), x1: X(0.165), side: "wall", skin: "glass-blue" as Mat }, { x0: X(0.445), x1: X(0.455), side: "wall", skin: "glass-blue" as Mat }] })); m.box("teak", X(0.03), X(0.075), D + 19.4, D + 19.5, -6.4, 6.4); T.pool(m, r, D + 19.5, oval(X(0.05), 0, 4, 4.4), { swimmers: 3 });
  // the glass sphere of the great hall, which swells out of both sides
  m.both(() => { const [cx, cy, a, h] = [X(0.315), D + 21, 11, 15], at = (u: number, v: number, k = 1): V3 => [cx + Math.sin(u) * Math.cos(v) * a, cy + Math.sin(v) * h, half - 3 + Math.cos(u) * Math.cos(v) * 6.4 * k], us = steps(fine ? 16 : 8, -1.57, 1.57), vs = steps(fine ? 14 : 7, -1.5, 1.5); m.sheet((i, j) => ((i * 7 + j * 3) % 5 === 0 ? "glass-lit" : "glass-blue"), vs.map((v) => us.map((u) => at(u, v))), [cx, cy, half - 6], true); if (fine) for (const v of vs) m.tube("shade", us.map((u) => at(u, v, 1.01)), 0.13, 4); });
  bridge(m, { y: y - 2.95, h: 2.95, aft: X(0.72), fore: X(0.815), half, rf: 40, pf: 2.6 }, 54, X(0.725), 7);
  open(q, y, { aft: X(0.065), fore: X(0.79), half: half + 0.3, ra: 5, rf: 36, pa: 7, pf: 2.6 }, [], "rail-blue");
  // the dome at the front: a sloped glass room and the ribbed white vault behind it, with a pool and palms inside
  T.dome(m, X(0.732), y + 0.2, 0, 21, 22.6, 7.6, { round: 40, up: 5, glass: "glass-roof", square: 2.8 }); T.arches(m, X(0.585), X(0.7), y + 0.2, (x) => mix(20, 18, (x - X(0.585)) / (X(0.7) - X(0.585))), (x) => 13.5 * Math.sin(Math.PI * mix(0.32, 0.8, (x - X(0.585)) / (X(0.7) - X(0.585)))) ** 0.8, 13, { thick: 0.75 }); T.pool(m, r, y, oval(X(0.715), 0, 7, 6, 30), { swimmers: 8 }); m.both(() => { T.tub(m, r, X(0.735), y, 9, 2.1); for (let i = 0; i < 6; i++) T.tree(m, r, X(0.625) + i * 7, y, 13.5, 6, true); T.loungers(m, r, X(0.64), X(0.7), y, 7.5, 12, "z-"); }); for (let i = 0; i < 4; i++) disc2(m, r, X(0.63) + i * 6, y); const mh = T.house(m, r, X(0.565), X(0.6), y, 12, 3, { roof: "white" }); T.mast(m, X(0.59), mh, 11); T.radome(m, X(0.575), mh, 6, 1.9); T.radome(m, X(0.575), mh, -6, 1.9); m.sweep("white", [[X(0.558), y, 0], [X(0.55), y + 14, 0]], rect(-2.6, 2.6, -1, 1)); if (fine) for (let i = 0; i < 8; i++) m.box("grey", X(0.5582) - i * 0.27 + 0.9, X(0.5582) - i * 0.27 + 1.06, y + 3 + i * 1.3, y + 3.7 + i * 1.3, -2, 2);
  // the lido: two pools before the big screen, and the island of tubs between them
  T.pool(m, r, y, oval(X(0.505), 0, 9, 5.4, 30, 3.4), { swimmers: 12, up: 0.8 }); T.pool(m, r, y, oval(X(0.43), 0, 8.5, 5.4, 30, 3.4), { swimmers: 10, up: 0.8 }); T.screen(m, X(0.392), y, 0, 14, 7.8, 1, 2.8); disc3(m, X(0.468), y); T.gallery(m, r, X(0.395), X(0.55), y + 3.5, half + 0.2, 17, y, { rail: "rail-blue" }); m.both(() => { T.tub(m, r, X(0.468), y + 0.8, 3.3, 1.9); T.loungers(m, r, X(0.405), X(0.545), y, 8, 15.6, "z-"); T.umbrellas(m, X(0.4), X(0.545), y + 3.5, 21.5, 12, "white", "blue"); T.tub(m, r, X(0.545), y, 6, 2); }); T.crowd(m, r, 80, X(0.4), X(0.55), y, -15, 15);
  // the funnel under its white arch
  const f = T.house(m, r, X(0.24), X(0.385), y, 17.5, 1, { roof: "teak" }), f2 = T.house(m, r, X(0.26), X(0.36), f, 11, 1, { roof: "deck-grey" }); archFunnel(q, X(0.262), X(0.352), f2, 9, 7.5); T.pipes(m, X(0.31), f2 + 3, 3.4, 10, 5, { lean: -0.05 }); T.pipes(m, X(0.31), f2 + 3, -3.4, 10, 5, { mat: "black", lean: -0.05 });
  // the family park aft: the glider that rolls out over the sea on its rail, a climb with a lookout, courts and nets
  const g = T.house(m, r, X(0.1), X(0.235), y, half - 2.5, 1, { roof: "deck-green", round: 8 }); T.skyride(m, spline([[X(0.225), g + 8, 0], [X(0.222), g + 7.6, 14], [X(0.205), g + 7.2, half + 1.5], [X(0.165), g + 6.8, half + 2.6], [X(0.125), g + 6.4, half + 0.5], [X(0.108), g + 6, 12], [X(0.106), g + 5.8, 0], [X(0.115), g + 6.2, -9], [X(0.16), g + 7, -11], [X(0.21), g + 7.8, -9]], 1.5, true), g, { n: 5, lanes: 1, car: ["teal", "blue"] }); T.ropes(m, r, X(0.17), X(0.215), g, -20, -12.5, { mast: "teal", pad: "white", high: 9 }); T.tower(m, X(0.228), g, 0, 12, { w: 6, roof: "hull-azure", posts: "white" }); T.climb(m, r, X(0.213), g, 0, 8, 10, 0, "hull-azure"); T.court(m, X(0.155), X(0.2), g, -7.5, 6, { ground: "blue", inner: "teal", net: 4 }); T.golf(m, r, X(0.112), X(0.15), g, -8, 6, 6); T.splash(m, r, X(0.125), X(0.165), g, 8, 19, {}); T.crowd(m, r, 50, X(0.11), X(0.23), g, -19, 19, 0.4);
  m.both(() => { T.loungers(m, r, X(0.07), X(0.095), y, 8, 21, "x-"); T.radome(m, X(0.09), y + 3, 11, 2.4, 2.5); m.box("white", X(0.086), X(0.094), y, y + 3, 9, 13); }); disc(q, X(0.93), D + 20.6, 7); return m;
}
const disc2 = (m: Mesh, r: Rng, x: number, y: number) => { T.disc(m, "teal", x, y, 0, 2.6, 2.6, 0.4); T.tree(m, r, x, y, 0, 3.4, true); };
const disc3 = (m: Mesh, x: number, y: number) => T.disc(m, "tile", x, y, 0, 5, 7.4, 0.8);
/** Plain waves in blue along the bow. */
function waves(q: Yard, f0: number) { const { m, s, X, D } = q; for (const [i, [lo, tall, a]] of ([[2, 3.4, 0.02], [6.6, 4, 0.08], [12.2, 6.4, 0.16]] as const).entries()) { const x0 = X(f0 + a), at = (x: number) => D + lo + 1.5 * Math.sin(x * 0.12 + i * 1.7) + 3 * smooth(X(0.8), X(1), x) * (i * 0.6 + 0.2); ribbon(m, s, "hull-cobalt", x0, X(1), at, (x) => at(x) + tall * smooth(x0, x0 + 46, x) * (0.72 + 0.28 * Math.sin(x * 0.12 + 1 + i)) + 0.02, 0.07 + i * 0.01); } }
/** Two white arches with a shell of slats between them, for a funnel. */
function archFunnel(q: Yard, x0: number, x1: number, y: number, h: number, half: number) { const { m, fine } = q; m.both(() => { const arc = steps(20).map((t): V3 => [mix(x0 - 4, x1 + 4, t), y + h * Math.sin(Math.PI * t) ** 0.7, half]); m.sweep("white", arc, rect(-0.6, 0.6, -0.8, 0.8)); const n = fine ? 9 : 4; for (let i = 1; i < n; i++) { const hi = (i / n) * h * 0.92, a = Math.asin(Math.min(1, (hi / h) ** (1 / 0.7))) / Math.PI; m.box("white", mix(x0 - 4, x1 + 4, a), mix(x0 - 4, x1 + 4, 1 - a), y + hi, y + hi + 0.35, half - 0.35, half + 0.2, { under: true }); } }); m.box("shade", x0 + 1, x1 - 1, y, y + h * 0.8, -half + 0.6, half - 0.6); }

function discovery(fine: boolean) {
  const D = 8.49, q = lay({ L: 330, B: 38.38, D, seed: 97, widest: 47, rake: 21, entry: [72, 98], sheer: 19.5, edge: 12.5, paint: "white", stern: 7, counter: 4, from: 0.78 }, fine), { m, r, X, half } = q;
  waves(q, 0.72); portRows(q, 0.05, 0.8, [4.4, 8.2]); boatDeck(q, D + 12.5, 6, 0.03, 0.82, [0.16, 0.215, 0.27, 0.325, 0.38, 0.55, 0.605, 0.66], "boat-orange", 4.2);
  const swell = (x: number) => 2.2 * smooth(X(0.37), X(0.43), x) * smooth(X(0.6), X(0.54), x), y = stack(q, 9, D + 18.5, 2.9, (i) => ({ aft: X(0.025 + i * 0.0058), fore: X(0.882 - i * 0.0085), half, ra: 6, rf: 26, pa: 5, pf: 2.8, front: "windows", bend: i > 5 ? swell : undefined })); bridge(m, { y: D + 38.8, h: 2.9, aft: X(0.75), fore: X(0.845), half, rf: 27, pf: 2.8 }, 47, X(0.79), 6);
  // the pool deck, and round it the deck above, open over both pools and the quiet one
  const w: Well[] = [{ x0: X(0.475), x1: X(0.615), half: 13.6 }, { x0: X(0.695), x1: X(0.765), half: 11.5 }]; deck(m, r, { y, h: 3.2, aft: X(0.08), fore: X(0.822), half: half + 0.2, ra: 6, rf: 24, pa: 5, pf: 2.8, side: "band", glass: "glass-blue", bend: swell, wells: w.map((a) => ({ ...a, side: "band" as Side })) }); const t = y + 3.2; open(q, t, { aft: X(0.078), fore: X(0.815), half: half + 0.6, ra: 6, rf: 24, pa: 5, pf: 2.8, bend: swell }, w, "rail-blue");
  T.pool(m, r, y, oval(X(0.572), 0, 7.6, 4.6, 28, 4), { swimmers: 11, up: 0.7 }); T.pool(m, r, y, oval(X(0.503), 0, 7.6, 4.6, 28, 4), { swimmers: 10, up: 0.7 }); T.disc(m, "tile", X(0.538), y, 0, 3.6, 7.4, 0.9); m.both(() => { m.turn("foam", X(0.538), 4.6, [[0.5, y + 0.9], [0.22, y + 5], [0.05, y + 7]], 8); T.tub(m, r, X(0.596), y, 9, 2); T.tub(m, r, X(0.482), y, 9, 2); T.loungers(m, r, X(0.49), X(0.59), y, 7, 12.8, "z-"); T.loungers(m, r, X(0.48), X(0.61), t, 14.8, half + 0.6, "z-"); T.umbrellas(m, X(0.48), X(0.61), t, 18, 11, "white", "blue"); }); T.screen(m, X(0.462), t, 0, 13, 7.4, 1, 1); T.crowd(m, r, 80, X(0.48), X(0.61), y, -12, 12);
  T.pool(m, r, y, oval(X(0.73), 0, 6, 4.4, 28, 4), { swimmers: 5, up: 0.7 }); m.both(() => { T.cabanas(m, X(0.703), 5, y, 9.4, "cloth", 4); T.tub(m, r, X(0.757), y, 6, 1.9); T.loungers(m, r, X(0.7), X(0.76), t, 12.6, 17.6, "z-"); });
  // the house with the white balls, the mast and the pleated white roof at the front
  const h1 = T.house(m, r, X(0.63), X(0.685), t, 12, 2, { roof: "hull-azure" }); for (const [a, b] of [[0.67, 6], [0.67, -6], [0.65, 0]] as const) T.radome(m, X(a), h1, b, 2.3, 1.6); T.mast(m, X(0.64), h1, 9); const h2 = T.house(m, r, X(0.77), X(0.822), t, half - 3.5, 1, { roof: "white", round: 3 }); m.both(() => { const n = fine ? 13 : 6; for (let i = 0; i < n; i++) { const a = (i / n) * 1.57, b = ((i + 1) / n) * 1.57, at = (g: number, k: number, up: number): V3 => [X(0.775) + Math.cos(g) * 17 * k, h2 + up, Math.sin(g) * 14 * k]; for (const [u, v, s] of [[a, (a + b) / 2, 0], [(a + b) / 2, b, 1]] as const) { const pt = (g: number, k: number, rise: number) => at(g, k, 6 * Math.cos((k * Math.PI) / 2) ** 0.7 + rise); for (const [k0, k1] of [[0.05, 0.4], [0.4, 0.75], [0.75, 1]] as const) m.quad("white", pt(u, k0, s ? 0.5 : 0), pt(v, k0, s ? 0 : 0.5), pt(v, k1, s ? 0 : 0.7), pt(u, k1, s ? 0.7 : 0), [0.2, 1, 0.1]); } } }); T.mast(m, X(0.765), t + 3, 13);
  // the walk with a floor of glass, out over the sea on the starboard side
  const zw = (x: number) => half + 0.6 + 8 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - X(0.43)) / (X(0.62) - X(0.43))))) ** 0.8; for (const [a, b] of steps(24, X(0.43), X(0.62)).slice(1).map((x, i) => [steps(24, X(0.43), X(0.62))[i], x])) { m.pane("rail-blue", [a, t, half + 1.6], [b, t, half + 1.6], [b, t, zw(b) + 1.2], [a, t, zw(a) + 1.2]); m.pane("rail-glass", [a, t, zw(a) + 1.2], [b, t, zw(b) + 1.2], [b, t + 1.3, zw(b) + 1.2], [a, t + 1.3, zw(a) + 1.2]); m.rod("white", [a, t - 0.1, zw(a) + 1.2], [b, t - 0.1, zw(b) + 1.2], 0.2, 5); m.rod("white", [a, t - 0.1, half], [a, t - 0.1, zw(a) + 1.2], 0.1, 4); } T.crowd(m, r, 6, X(0.5), X(0.56), t, half + 3, half + 7);
  // the funnel under its arch, the glass-roofed court behind it, a lawn, and the pool at the stern
  const f = T.house(m, r, X(0.235), X(0.445), t, 13.5, 1, { roof: "hull-azure", round: 4 }); archFunnel(q, X(0.25), X(0.395), f, 9.5, 7); T.pipes(m, X(0.275), f + 6, 3.6, 7, 6, { mat: "dark", lean: -0.05, pitch: 2 }); T.pipes(m, X(0.275), f + 6, -3.6, 7, 6, { mat: "dark", lean: -0.05, pitch: 2 }); T.radome(m, X(0.425), f, 6, 2.2); T.radome(m, X(0.425), f, -6, 2.2);
  T.court(m, X(0.165), X(0.228), t, -9.5, 9.5, { ground: "hull-azure", inner: "blue", net: 3.6 }); T.arches(m, X(0.162), X(0.232), t + 3.4, () => 10.5, () => 5, 5, { power: 3, thick: 0.22, glass: "glass-roof" }); m.box("deck-grey", X(0.125), X(0.157), t, t + 0.4, -9, 9, { top: "turf" }); T.golf(m, r, X(0.128), X(0.154), t + 0.4, 1, 8, 4); for (const s of [-1, 1]) T.radome(m, X(0.143), t + 0.4, s * 11.5, 2.1, 2.4); T.pool(m, r, t, oval(X(0.1), 0, 3.6, 5.6, 26), { swimmers: 5 }); m.both(() => { T.loungers(m, r, X(0.083), X(0.09), t, 1, 14, "x-"); T.tub(m, r, X(0.102), t, 9.4, 1.9); T.loungers(m, r, X(0.24), X(0.44), t, 14.6, 18.6, "z+"); }); T.crowd(m, r, 60, X(0.09), X(0.45), t, -18, 18);
  // the pool on the foredeck
  T.pool(m, r, D + 18.6, oval(X(0.925), 0, 5, 3.4, 24, 4), { swimmers: 3 }); m.both(() => T.tub(m, r, X(0.905), D + 18.6, 5, 1.7)); return m;
}

const YARD: Readonly<Record<LinerId, (fine: boolean, leave?: readonly string[]) => Mesh>> = { "icon-of-the-seas": icon, "star-of-the-seas": star, "utopia-of-the-seas": utopia, "msc-world-america": worldAmerica, "msc-euribia": euribia, "carnival-jubilee": jubilee, "carnival-panorama": panorama, "norwegian-encore": encore, "norwegian-aqua": aqua, "star-princess": starPrincess, "discovery-princess": discovery };
/**
 * The ids of the detailed liners.
 *
 * @example
 * ```ts
 * import { LINER_IDS } from "@johnmorrisdotca/fune-ships/liners";
 *
 * console.log(LINER_IDS.length); // 11
 * ```
 */
export const LINER_IDS = Object.keys(YARD) as LinerId[];
const FITTING: Readonly<Record<LinerId, readonly [number, Mat, Mat, Mat]>> = { "icon-of-the-seas": [307, "cloth-blue", "white", "hull-sky"], "star-of-the-seas": [313, "cloth-blue", "white", "hull-sky"], "utopia-of-the-seas": [311, "cloth-blue", "white", "blue"], "msc-world-america": [323, "dark", "white", "white"], "msc-euribia": [331, "cloth-blue", "white", "white"], "carnival-jubilee": [341, "cloth-blue", "red", "white"], "carnival-panorama": [353, "cloth-blue", "blue", "yellow"], "norwegian-encore": [361, "cloth-blue", "blue", "white"], "norwegian-aqua": [371, "teal", "blue", "blue"], "star-princess": [383, "cloth-blue", "white", "blue"], "discovery-princess": [397, "cloth-blue", "blue", "white"] };
/**
 * One liner as triangles, by material.
 *
 * @param id - the liner's id
 * @param level - `fine` has every cabin, lounger and guest; `coarse` is for a distance
 * @param leave - the names of the parts to leave out, such as `hung-pool`
 * @returns the triangles, by material
 * @example
 * ```ts
 * import { liner } from "@johnmorrisdotca/fune-ships/liners";
 *
 * const ship = liner("star-of-the-seas", "coarse");
 * console.log(ship.triangles, [...ship.buckets.keys()]);
 * ```
 */
export const liner = (id: LinerId, level: "fine" | "coarse" = "fine", leave: readonly string[] = []): Mesh => {
  const m = YARD[id](level === "fine", leave), [seed, cloth, a, b] = FITTING[id];
  furnish(m, rng(seed), { from: 24, x0: -188, x1: 170, cloth, shade: [a, b] }); return m;
};
