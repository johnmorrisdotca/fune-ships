// RMS Titanic for the drawings and the plain 3D looks: the same hull, decks, funnels, boats and portholes as the painted model (scripts/titanic), from the same measurements of the builders' plans of 1911, with
// the smallest things left out. Her length, her width, her draught and the height of her funnels are sourced. No name, flag or emblem is drawn. The part's axis is the middle of the ship, y = 0 is the keel, +x is
// the bow and +z the starboard side.

import type { MaterialName } from "./materials.ts";
import type { Piece, Vec3 } from "./pieces.ts";
import { mix, skins } from "./recoveryship.ts";
import { pipe, slab, span } from "./solids.ts";
import { BOATS, DECKS, FUNNELS, half, lift, PAINT, PORTHOLES, shell, unlift } from "./titanicplan.ts";

type Point = readonly [number, number];
type Row = readonly Vec3[];

/**
 * The size of the Titanic, in metres: 882 ft 9 in long over all, 92 ft 6 in wide, and 34 ft 7 in deep in the water.
 *
 * @example
 * ```ts
 * import { TITANIC_SIZE } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * console.log(TITANIC_SIZE.length); // metres
 * ```
 */
export const TITANIC_SIZE = { length: 269.06, beam: 28.19, draught: 10.54 } as const;
/** 94 ft, over the boat and promenade decks. */
const WIDE = 14.33;
/**
 * The width of the Titanic over the ends of her bridge, which stand out over the ship's side, in metres.
 *
 * @example
 * ```ts
 * import { TITANIC_WIDEST } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * console.log(TITANIC_WIDEST); // metres
 * ```
 */
export const TITANIC_WIDEST = 30;
/**
 * The tops of the Titanic's masts over the keel, as the builders' profile has them, in metres.
 *
 * @example
 * ```ts
 * import { TITANIC_TOP } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * console.log(TITANIC_TOP); // metres
 * ```
 */
export const TITANIC_TOP = 72.6;
const FUNNEL_TOP = 53.3;

const { shelter: C, line: LINE, bridge: B, promenade: A, boat: BOAT } = DECKS;
const ROOF = 31.4;
const SIDES = [1, -1] as const;
const TAU = Math.PI * 2;
const steps = (n: number, a = 0, b = 1): number[] => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const spread = (a: number, b: number, gap: number): number[] => steps(Math.max(1, Math.round((b - a) / gap)), a, b);

/** A thin rod with few sides: she has hundreds of them. */
const rod = (material: MaterialName, a: Vec3, b: Vec3, r: number, sides: number): Piece => ({ ...pipe(material, a, b, r), outline: steps(sides, 0, TAU).slice(1).map((q): Point => [Math.cos(q) * r, Math.sin(q) * r]) });

/**
 * The Titanic built from simple pieces. `loadShip("titanic")` brings the detailed model.
 *
 * @returns the pieces: metres, the keel at y = 0, the bow towards +x and starboard towards +z
 * @example
 * ```ts
 * import { meshOf, titanic } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * console.log(meshOf(titanic()).size); // how many materials
 * ```
 */
export function titanic(): Piece[] {
  const [aft, fore] = [-TITANIC_SIZE.length / 2, TITANIC_SIZE.length / 2];
  const { face, pieces } = skins([[aft, 0], [fore, 0], [fore, TITANIC_TOP], [aft, TITANIC_TOP]], TITANIC_WIDEST);
  const up = ([x, y, z]: Vec3): Vec3 => [x, y + lift(x, y), z];

  /** A four-cornered face, raised by the sheer and turned away from a point inside. */
  const quad = (material: MaterialName, a: Vec3, b: Vec3, c: Vec3, d: Vec3, from: Vec3) => {
    const [p, q] = [[c[0] - a[0], c[1] - a[1], c[2] - a[2]], [d[0] - b[0], d[1] - b[1], d[2] - b[2]]];
    const normal = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const away = [0, 1, 2].reduce((sum, k) => sum + normal[k] * ((a[k] + b[k] + c[k] + d[k]) / 4 - from[k]), 0);
    const [e, f, g, h] = [a, b, c, d].map(up);
    if (away >= 0) face(material, e, f, g, h);
    else face(material, h, g, f, e);
  };
  const sheet = (material: MaterialName | ((row: number) => MaterialName), rows: readonly Row[], from: (at: Vec3) => Vec3) => {
    for (let r = 0; r + 1 < rows.length; r++)
      for (let i = 0; i + 1 < rows[r].length; i++) {
        const [a, b, c, d] = [rows[r][i], rows[r][i + 1], rows[r + 1][i + 1], rows[r + 1][i]];
        quad(typeof material === "string" ? material : material(r), a, b, c, d, from([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2]));
      }
  };
  /** A house with upright walls, cut so that it follows the sheer, and its roof. */
  const house = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, roof: MaterialName = "white-worn") => {
    const xs = spread(x0, x1, 14);
    for (const z of [z0, z1]) sheet("house-white", [y0, y1].map((y) => xs.map((x): Vec3 => [x, y, z])), ([x, y]) => [x, y, (z0 + z1) / 2]);
    for (const x of [x0, x1]) quad("house-white", [x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
    sheet(roof, [z0, z1].map((z) => xs.map((x): Vec3 => [x, y1, z])), ([x, y, z]) => [x, y - 1, z]);
  };
  const deck = (y: number, x0: number, x1: number, wide: (x: number) => number) => sheet("deck-tan", [-1, 1].map((s) => spread(x0, x1, 7).map((x): Vec3 => [x, y, s * wide(x)])), ([x, , z]) => [x, y - 1, z]);
  /** A window in the ship's side or a wall along it. */
  const light = (material: MaterialName, x: number, y: number, z: number, w: number, h: number) => quad(material, [x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], [x, y, 0]);
  const across = (material: MaterialName, x: number, y: number, z: number, w: number, h: number, way: number) => quad(material, [x, y - h / 2, z - w / 2], [x, y - h / 2, z + w / 2], [x, y + h / 2, z + w / 2], [x, y + h / 2, z - w / 2], [x - way, y, z]);

  // the hull, lofted from the outlines of the deck plans
  const us = [0, 0.001, 0.004, 0.01, 0.02, 0.035, ...steps(30, 0.06, 0.95), 0.972, 0.988, 1];
  const levels = [0, 0.25, 0.9, 2.4, 5, 7.6, PAINT, 15, 18.2, LINE - 0.25, LINE];
  const paint = (r: number): MaterialName => (levels[r] < PAINT ? "ship-red" : levels[r] < LINE - 0.3 ? "hull-black" : "mark-yellow");
  const inside = ([x, y]: Vec3): Vec3 => [Math.max(-112, Math.min(95, x)), Math.max(y, 5) + (y > 16 && x < -118 ? 6 : 0), 0];
  const place = (u: number, y: number, s: number): Vec3 => {
    const [x, z] = shell(u, y);
    return [x, y, s * z];
  };
  const wall = (x0: number, x1: number, y1: number, s: number) => sheet("house-white", [LINE, y1].map((y) => spread(x0, x1, 7).map((x): Vec3 => [x, y, s * half(x, y)])), ([x, y]) => [x, y, 0]);
  for (const s of SIDES) {
    sheet(paint, levels.map((y) => us.map((u) => place(u, y, s))), inside);
    // the white band over the gold line: poop, bridge deck and forecastle, with the two wells between them
    for (const ends of [us.filter((u) => u < 0.07), us.filter((u) => u > 0.94)]) sheet("house-white", [LINE, B].map((y) => ends.map((u) => place(u, y, s))), ([x, y]) => [Math.max(-112, Math.min(95, x)), y, 0]);
    wall(shell(0.06, B)[0], -100.5, B, s);
    wall(-87, 81, B, s);
    wall(92.5, shell(0.95, B)[0], B, s);
    for (const [y, xs] of PORTHOLES) for (const x of xs) {
      const at = unlift(x, y);
      light(y > LINE ? "glass" : "window", x, at, s * (half(x, at) + 0.05), 0.42, 0.42);
    }
  }
  // the round of the counter, closed across the middle line
  for (let i = 0; i + 1 < levels.length; i++) quad(paint(i), place(0, levels[i], -1), place(0, levels[i], 1), place(0, levels[i + 1], 1), place(0, levels[i + 1], -1), inside(place(0, levels[i], 1)));
  quad("house-white", place(0, LINE, -1), place(0, LINE, 1), place(0, B, 1), place(0, B, -1), [-112, B, 0]);
  deck(B, -134, -101.8, (x) => half(x, B));
  deck(B, 93.6, 133.9, (x) => half(x, B));
  deck(C, -102, -78, (x) => half(x, C) - 0.1);
  deck(C, 79, 94, (x) => half(x, C) - 0.1);
  deck(B, -86.2, 79.4, (x) => half(x, B) - 0.05);
  for (const [x, way] of [[-102, 1], [93.8, -1], [79.4, 1], [-78.4, -1]] as const) quad("house-white", [x, C, -half(x, C) + 0.1], [x, C, half(x, C) - 0.1], [x, B, half(x, B) - 0.1], [x, B, 0.1 - half(x, B)], [x - way, C, 0]);

  // the bridge deck's screen, and the promenade over it with its closed fore part
  house(-81, 76, -9.7, 9.7, B, A - 0.1);
  deck(A, -78.1, 75.3, () => WIDE);
  deck(A, -91.7, -78.1, (x) => (x < -88 ? 2.6 : 7));
  deck(BOAT, -71, 73.2, () => WIDE);
  for (const [x0, x1, z] of [[-71.3, -32, 9.3], [-32, -11.4, 5.4], [-11.4, 18.9, 9.5], [18.9, 28.4, 5.9], [28.4, 71.9, 9.2]] as const) house(x0, x1, -z, z, A, BOAT - 0.1);
  for (const s of SIDES) {
    const xs = spread(-41.4, 69.6, 7.4);
    sheet("house-white", [B, A].map((y) => xs.map((x): Vec3 => [x, y, s * half(x, B)])), ([x, y]) => [x, y, 0]);
    for (const x of spread(-40, 68, 1.86)) light("window", x, B + 1.62, s * (half(x, B) + 0.04), 0.95, 1);
    for (const [x0, x1, y] of [[-86, -41.4, B], [-78.1, 75.3, A]] as const) sheet("house-white", [y - 0.25, y + 1.1].map((h) => spread(x0, x1, 9).map((x): Vec3 => [x, h, s * (y === A ? WIDE : half(x, B))])), ([x, h]) => [x, h, 0]);
    sheet("house-white", [BOAT - 0.35, BOAT].map((h) => spread(-71, 73.2, 9).map((x): Vec3 => [x, h, s * WIDE])), ([x, h]) => [x, h, 0]);
    for (const x of spread(-70.9, 14, 2.74)) light("house-white", x, A + 1.95, s * WIDE, 0.18, 1.8);
    for (const x of spread(-84.5, -42.5, 2.75)) light("house-white", x, B + 1.85, s * half(x, B), 0.16, 1.6);
    sheet("house-white", [A + 1.05, BOAT - 0.3].map((h) => spread(16.8, 75.3, 9).map((x): Vec3 => [x, h, s * WIDE])), ([x, h]) => [x, h, 0]);
    for (const x of spread(17.6, 74.5, 1.39)) light("window", x, A + 1.86, s * (WIDE + 0.03), 1, 1.12);
    for (const x of spread(-69, 14, 3)) light(x > -33 && x < -11 ? "glass" : "window", x, A + 1.5, s * ((x > -32 && x < -11.4 ? 5.4 : x < -32 ? 9.3 : 9.5) + 0.04), 1, 1.6);
    for (const x of spread(-79, -43, 1.95)) light("glass", x, B + 1.65, s * 9.74, 0.72, 0.95);
  }
  quad("house-white", [75.3, A, -WIDE], [75.3, A, WIDE], [75.3, BOAT, WIDE], [75.3, BOAT, -WIDE], [70, A, 0]);
  for (const z of spread(-12.9, 12.9, 1.72)) across("window", 75.34, A + 1.75, z, 0.72, 0.95, 1);
  for (const z of spread(-8.8, 8.8, 1.95)) across("window", 76.04, B + 1.6, z, 0.6, 0.8, 1);

  // the houses on the boat deck, from the bridge aft
  house(39.1, 69.2, -6.95, 6.95, BOAT, ROOF);
  house(29.1, 39.1, -8.7, 8.7, BOAT, ROOF);
  house(15, 29.1, -3.4, 8.1, BOAT, ROOF);
  house(-11.3, 14.8, -9.4, 9.4, BOAT, BOAT + 0.9);
  house(-20.8, -6.9, -3.4, 7.5, BOAT, ROOF);
  house(-32.7, -24.3, -6.8, 6.8, BOAT, ROOF + 0.35);
  house(-61.8, -41.7, -8.6, 8.6, BOAT, BOAT + 0.9);
  house(-55.6, -44.4, -3.1, 3.1, BOAT + 0.9, ROOF);
  house(-71, -62.6, -2.95, 2.95, BOAT, 33.7);
  for (const s of SIDES) {
    for (const x of spread(40.6, 68, 2.1)) light("window", x, BOAT + 1.65, s * 7, 0.6, 0.85);
    for (const x of [30.8, 33.6, 36.6]) light("window", x, BOAT + 1.5, s * 8.74, 0.95, 1.6);
    house(71.6, 73.7, s > 0 ? 13.1 : -TITANIC_WIDEST / 2, s > 0 ? TITANIC_WIDEST / 2 : -13.1, BOAT, BOAT + 2.55);
  }
  for (const x of spread(16.6, 27.6, 1.83)) light("window", x, BOAT + 1.5, 8.14, 0.95, 1.65);
  const front = steps(12, -1, 1).map((t): Point => [74.2 + 1.7 * (1 - t * t), t * 9.4]);
  const bridge = (y: number): Row => front.map(([x, z]): Vec3 => [x, y, z]);
  sheet((r) => (r === 1 ? "glass" : "house-white"), [BOAT, BOAT + 1.25, BOAT + 2.25, BOAT + 2.8].map(bridge), ([, y]) => [60, y, 0]);
  sheet("white-worn", [bridge(BOAT + 2.8), front.map(([, z]): Vec3 => [69.2, BOAT + 2.8, z])], ([x, y, z]) => [x, y - 1, z]);
  for (const s of SIDES) quad("house-white", [74.2, BOAT, s * 9.4], [73.4, BOAT, s * 13.2], [73.4, BOAT + 1.3, s * 13.2], [74.2, BOAT + 1.3, s * 9.4], [70, BOAT, s * 11]);
  // the glass dome over the first class staircase, and the one aft
  for (const [x, a, y] of [[34, 3.4, ROOF], [-36, 2.7, BOAT]] as const) sheet("glass-dome", [0, 0.5, 1, 1.5].map((e) => steps(14, 0, TAU).map((q): Vec3 => [x + Math.cos(q) * a * Math.cos(e), y + 0.3 + Math.sin(e) * 1.2, Math.sin(q) * 2.7 * Math.cos(e)])), () => [x, y - 1, 0]);

  // the funnels: oval, and leaning aft
  const oval = (foot: number, lean: number, y: number, d = 0, n = 20): Row => steps(n, 0, TAU).map((q): Vec3 => [foot + lean * (y - ROOF) + Math.cos(q) * (3.74 + d), y - (y > ROOF + 1 ? Math.cos(q) * 3.74 * lean : 0), Math.sin(q) * (2.9 + d)]);
  const out: Piece[] = [];
  for (const funnel of FUNNELS) {
    const lean = (funnel.top - funnel.foot) / (FUNNEL_TOP - ROOF);
    const axis = ([, y]: Vec3): Vec3 => [funnel.foot + lean * (y - ROOF), y, 0];
    sheet((r) => (r < 3 ? "funnel-buff" : "hull-black"), [ROOF, ROOF + 1.01, 40, FUNNEL_TOP - 6.1, FUNNEL_TOP].map((y) => oval(funnel.foot, lean, y)), axis);
    sheet("soot", [oval(funnel.foot, lean, FUNNEL_TOP), oval(funnel.foot, lean, FUNNEL_TOP - 1.5, -0.2)], ([x, y, z]) => [x * 2 - axis([0, y, 0])[0], y, z * 2]);
    sheet("soot", [oval(funnel.foot, lean, FUNNEL_TOP - 1.5, -0.2), oval(funnel.foot, lean, FUNNEL_TOP - 1.5, -2.9)], ([x, y, z]) => [x, y - 3, z]);
    for (const e of SIDES) {
      const at = (y: number): Vec3 => up([funnel.foot + lean * (y - ROOF) + e * 4.1, y, 0]);
      out.push(pipe("funnel-buff", at(ROOF), at(FUNNEL_TOP - 4), 0.21, 6));
    }
  }

  // the twenty boats: fourteen lifeboats and two cutters under the davits, two folding boats by the cutters and two on the officers' roof
  const boat = (x: number, y: number, z: number, long: number, beam: number, deep: number) => {
    const ts = steps(6, -1, 1);
    const wide = (t: number) => (Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.6)) * beam) / 2;
    const row = (w: number, h: number): Row => ts.map((t): Vec3 => [x + (t * long) / 2, y + h * (deep + 0.32 * t * t), z + w * wide(t)]);
    for (const s of SIDES) sheet("house-white", [row(0, 0), row(s * 0.75, 0.25), row(s, 1)], () => [x, y + deep, z]);
    sheet("mark-white", [row(-1, 1), row(0, 1.15), row(1, 1)], () => [x, y, z]);
  };
  for (const s of SIDES) {
    BOATS.forEach((x, i) => {
      const [long, beam, deep] = i ? [9.14, 2.77, 1.22] : [7.67, 2.18, 0.91];
      boat(x, BOAT + 0.72, s * 12.95, long, beam, deep);
      for (const e of SIDES) {
        const dx = x + e * (long / 2 + 0.28);
        const [a, b, c] = ([[dx, BOAT, s * 13.2], [dx, BOAT + 3.6, s * 12.85], [dx - e * 1.1, BOAT + 4.6, s * 12.85]] as const).map((p) => up(p as Vec3));
        out.push(rod("house-white", a, b, 0.14, 5), rod("house-white", b, c, 0.11, 5));
      }
    });
    boat(63.9, BOAT + 0.15, s * 9.7, 8.36, 2.44, 0.62);
    boat(50.6, ROOF + 0.1, s * 4.9, 8.36, 2.44, 0.62);
  }

  // the masts with their stays, the crow's nest, the cranes and the hatches
  const [foremast, mainmast] = [[[98.7, B, 0], [90.3, TITANIC_TOP - lift(90.3, TITANIC_TOP), 0]], [[-82.6, B, 0], [-91.6, TITANIC_TOP - lift(-91.6, TITANIC_TOP), 0]]] as const;
  const on = (mast: readonly [Vec3, Vec3] | typeof foremast | typeof mainmast, y: number): Vec3 => up([mix(mast[0][0], mast[1][0], (y - B) / (mast[1][1] - B)), y, 0]);
  const masts: Piece[] = [foremast, mainmast].flatMap((mast) => [pipe("mast-wood", on(mast, B), on(mast, 50), 0.42, 8, true), pipe("mast-wood", on(mast, 50), on(mast, mast[1][1]), 0.2, 8, true)]);
  const wire = (a: Vec3, b: Vec3) => out.push(rod("hull-black", a, b, 0.05, 3));
  for (const s of SIDES) {
    for (const x of [95.6, 93.1, 90.6, 88.1]) wire(on(foremast, 44.6), up([x, LINE, s * half(x, LINE)]));
    for (const x of [-82.4, -84.5, -86.6, -88.7]) wire(on(mainmast, 44.6), up([x, LINE, s * half(x, LINE)]));
    for (const { foot, top } of FUNNELS) for (const [dx, z] of [[10, 9], [2, 10], [-7, 9.6]] as const) wire(up([mix(foot, top, 0.7) + dx / 5, FUNNEL_TOP - 6.4, s * 2.7]), up([Math.min(70, foot + dx), foot + dx > 39 && z < 9.5 ? ROOF : BOAT, s * z]));
  }
  wire(on(foremast, 66), up([133.4, B + 0.5, 0]));
  wire(on(mainmast, 66), up([-119.5, B, 0]));
  wire(on(foremast, 69), on(mainmast, 69));
  const nest = on(foremast, 38.2);
  out.push(span("house-white", nest[0] + 0.3, nest[0] + 1.7, nest[1], nest[1] + 1.2, -0.75, 0.75));
  out.push(pipe("mast-wood", up([97.8, B + 1.6, 0]), up([82.4, 41, 0]), 0.17, 6));
  for (const [x, y, z, way] of [[82, C, 6.9, 1], [-106, B, 7, 1], [-88, C, 7.1, -1], [-75.7, A, 11.5, -1]] as const) for (const s of SIDES) {
    const [foot, head, end] = ([[x, y, s * z], [x, y + 3.9, s * z], [x + way * 8.4, y + 5.4, s * z]] as const).map((p) => up(p as Vec3));
    out.push(rod("house-white", foot, head, 0.45, 6), rod("house-white", [foot[0], foot[1] + 1, foot[2]], end, 0.14, 4));
  }
  for (const [x, y, long, wide] of [[88.5, C, 5.2, 4.6], [104.6, B, 4.4, 3.4], [-91.6, C, 4.4, 4.6], [-99, C, 3, 4.6]] as const) house(x - long / 2, x + long / 2, -wide / 2, wide / 2, y, y + 0.8, "deck-worn");
  house(-112.8, -109.8, -2, 2, B, B + 2.2);
  sheet("deck-tan", [-11.4, 11.4].map((z): Row => [[-121, B + 2.5, z], [-118.4, B + 2.5, z]]), ([x, y, z]) => [x, y - 1, z]);

  // the rudder, and the three screws
  const rudder: readonly Point[] = [[-125, 0.4], [-126.6, 0.75], [-128.2, 1.75], [-129.4, 3.4], [-130.05, 6.5], [-129.6, 9.7], [-129.1, PAINT], [-125, PAINT]];
  const head: readonly Point[] = [[-125, PAINT], [-129.1, PAINT], [-126.35, 17.6], [-124.7, 17.6]];
  for (const [material, outline] of [["ship-red", rudder], ["hull-black", head]] as const) out.push({ kind: "plate", material, frame: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] }, outline, thickness: 0.4, plain: true, only: "mesh" });
  out.push(span("ship-red", -125.1, -118, 0.05, 0.5, -0.25, 0.25), span("ship-red", -125.1, -124.6, 0.3, 10.5, -0.25, 0.25));
  const screw = (x: number, z: number, r: number, turn: number) => {
    out.push(pipe("copper", [x + 0.8, 3.7, z], [x - 0.9, 3.7, z], r * 0.18, 10));
    for (let k = 0; k < 3; k++) {
      const q = turn + (k / 3) * TAU;
      const at = (d: number, w: number, dx: number): Vec3 => [x + dx, 3.7 + Math.cos(q) * d - Math.sin(q) * w, z + Math.sin(q) * d + Math.cos(q) * w];
      const blade: Row = [at(r * 0.12, -r * 0.1, 0.3), at(r * 0.6, -r * 0.27, 0.35), at(r, 0, 0), at(r * 0.6, r * 0.27, -0.35)];
      quad("copper", blade[0], blade[1], blade[2], blade[3], [x + 3, 3.7, z]);
      quad("copper", blade[0], blade[1], blade[2], blade[3], [x - 3, 3.7, z]);
    }
  };
  screw(-122.35, 0, 2.59, 0.35);
  for (const s of SIDES) {
    screw(-115.1, s * 5.94, 3.58, 0.2 + s * 0.4);
    out.push(pipe("ship-red", [-94, 3.7, s * 5.6], [-114, 3.7, s * 5.94], 0.85, 10));
  }

  // the drawing's own ship: the hull in flat outlines, the houses as steps, and the funnels
  const drawn = (piece: Piece): Piece => ({ ...piece, only: "drawing" });
  const plan = (y: number, x0 = -200, x1 = 200): Point[] => {
    const side = [0, 0.004, 0.02, 0.06, 0.14, 0.3, 0.5, 0.7, 0.82, 0.9, 0.96, 1].map((u) => shell(u, y)).filter(([x]) => x > x0 && x < x1);
    const ends = [x0, x1].filter((x) => Math.abs(x) < 134).map((x): Point => [x, half(x, y)]);
    const list = [...side, ...ends].sort((a, b) => a[0] - b[0]);
    return [...list, ...list.map(([x, z]): Point => [x, -z]).reverse()];
  };
  /** An upright-sided block whose long sides lean in no way, raised by the mean of its sheer. */
  const block = (material: MaterialName, outline: Point[], y0: number, y1: number) => {
    const xs = outline.map(([x]) => x);
    const rise = (lift(Math.min(...xs), y1) + lift(Math.max(...xs), y1) + 2 * lift((Math.min(...xs) + Math.max(...xs)) / 2, y1)) / 4;
    return drawn(slab(material, outline, y0 + (y0 > PAINT ? rise : 0), y1 + rise));
  };
  out.push(block("ship-red", plan(5), 0, PAINT), block("hull-black", plan(13), PAINT, 15), block("hull-black", plan(17.4), 15, 18.2), block("hull-black", plan(LINE), 18.2, LINE));
  out.push(block("house-white", plan(B, -200, -102), LINE, B), block("house-white", plan(B, 94), LINE, B), block("house-white", plan(B, -86, 80), LINE, B));
  const flat = (x0: number, x1: number, y0: number, y1: number, z: number) => block("house-white", [[x0, -z], [x1, -z], [x1, z], [x0, z]], y0, y1);
  out.push(flat(-78, 75.3, B, A, WIDE - 0.4), flat(-71, 75.3, A, BOAT, WIDE), flat(39.1, 74, BOAT, ROOF, 6.95), flat(15, 39.1, BOAT, ROOF, 8.4), flat(-20.8, -6.9, BOAT, ROOF, 3.4), flat(-32.7, -24.3, BOAT, ROOF, 6.8), flat(-55.6, -44.4, BOAT, ROOF, 3.1), flat(-71, -62.6, BOAT, 33.7, 2.95));
  // the rows of windows, as lines on the two sides
  const row = (x0: number, x1: number, y: number, z: number): Piece => ({ kind: "lines", weight: "feature", only: "drawing", paths: SIDES.map((s) => spread(x0, x1, 12).map((x) => up([x, y, s * z]))) });
  out.push(row(-41, 69, B + 1.6, WIDE - 0.3), row(17, 75, A + 1.9, WIDE + 0.05));
  for (const { foot, top } of FUNNELS) {
    const lean = (top - foot) / (FUNNEL_TOP - ROOF);
    const rise = lift(foot, ROOF);
    const mid = FUNNEL_TOP - 6.1;
    for (const [material, y0, y1] of [["funnel-buff", ROOF, mid], ["hull-black", mid, FUNNEL_TOP]] as const) out.push(drawn({ kind: "lathe", material, at: [foot + lean * (y0 - ROOF) - lean * y0, 0], lean: [lean, 0], segs: 16, outline: true, profile: [[0.001, y0 + rise], [3.3, y0 + rise], [3.3, y1 + rise], [0.001, y1 + rise]] }));
  }
  for (const s of SIDES) for (const x of BOATS) out.push(drawn(span("house-white", x - 4.4, x + 4.4, BOAT + 0.7 + lift(x, BOAT), BOAT + 1.9 + lift(x, BOAT), Math.min(s * 11.7, s * 14.2), Math.max(s * 11.7, s * 14.2), true)));
  return [...pieces(), ...out, ...masts];
}
