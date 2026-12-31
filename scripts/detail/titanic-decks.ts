// The Titanic's decks and houses.
import { FUNNELS, half } from "../../src/model/titanicplan.ts";
import { chance, type Part, shade, type V3 } from "./kit.ts";
import { A, across, along, B, BOAT, BRASS, bench, box, bulwark, C, cowl, DARK, deck, door, fan, house, mix, type P2, pane, rail, run, SIDES, skin, spread, steps, TEAK, WHITE, WIDE, WOOD } from "./titanic-parts.ts";

export function cells(part: Part): void {
  const inset = (y: number) => (x: number) => Math.max(0.02, half(x, y) - 0.1);
  deck(part, B, -134.2, -101.8, inset(B));
  deck(part, B, 93.6, 134.1, inset(B));
  deck(part, C, -103.2, -78, inset(C));
  deck(part, C, 74, 96, inset(C));
  deck(part, B, -86.2, 79.3, inset(B));
  deck(part, A, -78.1, 75.3, () => WIDE, { under: true });
  deck(part, A, -91.7, -78.1, (x) => (x < -88 ? 2.6 : x < -82.5 ? 5.8 : 8.6), { under: true });
  deck(part, BOAT, -71, 73.2, () => WIDE, { under: true });
  // the ends of the raised decks over the wells
  const end = (x: number, y0: number, y1: number, z: number, way: number, doors: readonly number[], lights: readonly number[]) => {
    part.flat("house", [[x, y0, -Math.min(z, half(x, y0) - 0.1)], [x, y0, Math.min(z, half(x, y0) - 0.1)], [x, y1, z], [x, y1, -z]], WHITE, [way, 0, 0]);
    for (const d of doors) door(part, [x, y0 + 0.15, d], [way, 0]);
    across(part, x, lights, y0 + 1.75, 0.42, 0.42, way);
  };
  end(-102, C, B, half(-102, B) - 0.1, 1, [-4.4, 4.4, -8.6, 8.6], [-10.6, -6.5, -2, 2, 6.5, 10.6]);
  end(94, C, B, half(94, B) - 0.15, -1, [-7.5, 7.5, -2.4, 2.4], [-9.8, -5, 5, 9.8]);
  end(79.4, C, B, half(79.4, B) - 0.1, 1, [-10.5, 10.5], [-8.6, -6.4, -4.2, -2, 0, 2, 4.2, 6.4, 8.6]);
  end(-78.4, C, B, 9.4, -1, [-6, 6], [-8, -3.6, 0, 3.6, 8]);
}

export function superstructure(part: Part): void {
  const sideAt = (x: number) => half(x, B);
  // the bridge deck, B: a screen with windows from amidships to the bow end, an open promenade aft
  house(part, [[-81, -8.5], [-71, -9.7], [76, -9.7], [76, 9.7], [-71, 9.7], [-81, 8.5]], B, A - 0.15, { eave: 0, thick: 0.01 });
  for (const s of SIDES) {
    const xs = spread(-41.4, 69.6, 3.7);
    skin(part, "house", [B, B + 1.2, A - 0.05].map((y) => xs.map((x): V3 => [x, y, s * sideAt(x)])), () => WHITE, ([x, y]) => [x, y, 0]);
    // her windows here were set in uneven groups, one of the marks that told her from her sister
    let x = -40.2;
    for (let i = 0; x < 68.6; i++) {
      const narrow = chance(i, 5) < 0.45;
      const w = narrow ? 0.62 : 0.98;
      if (Math.abs(x + 20.7) > 0.7 && Math.abs(x - 47) > 0.7) pane(part, [x + w / 2, B + 1.62, s * (sideAt(x) + 0.01)], [0, s], w, 1.02, { bars: !narrow });
      x += w + (narrow && chance(i, 9) < 0.55 ? 0.34 : 0.78);
    }
    bulwark(part, run(-86.2, -41.4, B, (v) => s * (sideAt(v) - 0.05)), 1.07);
    for (const v of spread(-84.5, -42.5, 2.75)) part.beam("house", [v, B + 1.07, s * (sideAt(v) - 0.05)], [v, A - 0.1, s * (sideAt(v) - 0.05)], 0.14, 0.14, [1, 0, 0], WHITE);
    bulwark(part, run(69.6, 79.4, B, (v) => s * (sideAt(v) - 0.05)), 1.07);
    for (const v of [71.6, 74.6]) part.beam("house", [v, B + 1.07, s * (sideAt(v) - 0.05)], [v, A - 0.1, s * (sideAt(v) - 0.05)], 0.14, 0.14, [1, 0, 0], WHITE);
    along(part, spread(-79, -43, 1.95).filter((_, i) => i % 6 !== 5), B + 1.65, s * 9.72, 0.72, 0.95, { bars: true });
    for (const v of [-68.6, -56.9, -45.2]) door(part, [v, B, s * 9.72], [0, s]);
    along(part, [71.2, 73.2], B + 1.6, s * 9.72, 0.6, 0.8);
  }
  bulwark(part, [[79.35, B, -sideAt(79.4) + 0.1], [79.35, B, 0], [79.35, B, sideAt(79.4) - 0.1]], 1.07);
  across(part, 76.02, spread(-8.8, 8.8, 1.95), B + 1.6, 0.6, 0.8, 1);

  // the promenade deck, A. The front of the promenade was closed in by a screen 192 ft long, which her sister never had.
  house(part, [[39, -9.3], [71.9, -9.3], [71.9, 9.3], [39, 9.3]], A, BOAT - 0.15, { eave: 0, thick: 0.01 });
  house(part, box(28.4, 39, -9.1, 9.1), A, BOAT - 0.15, { eave: 0, thick: 0.01 });
  house(part, box(18.9, 28.4, -5.9, 5.9), A, BOAT - 0.15, { eave: 0, thick: 0.01 });
  const bays = (x0: number, x1: number, z: number, deep: number): P2[] => {
    const one = (s: number): P2[] => {
      const n = 3;
      const w = (x1 - x0) / n;
      return Array.from({ length: n }, (_, i) => [[x0 + w * (i + 0.12), z], [x0 + w * (i + 0.27), z + deep], [x0 + w * (i + 0.73), z + deep], [x0 + w * (i + 0.88), z]] as P2[]).flat().map(([x, q]): P2 => [x, s * q]);
    };
    return [[x0, -z], ...one(-1), [x1, -z], [x1, z], ...one(1).reverse(), [x0, z]];
  };
  const [lounge, smoke] = [bays(-11.4, 18.9, 8.7, 0.9), bays(-62, -41.7, 8.7, 0.8)];
  house(part, lounge, A, BOAT - 0.15, { eave: 0, thick: 0.01 });
  house(part, box(-32, -11.4, -5.4, 5.4), A, BOAT - 0.15, { eave: 0, thick: 0.01 });
  house(part, box(-41.7, -32, -9.4, 9.4), A, BOAT - 0.15, { eave: 0, thick: 0.01 });
  house(part, smoke, A, BOAT - 0.15, { eave: 0, thick: 0.01 });
  house(part, [[-71.3, -8.2], [-69.6, -9.2], [-62, -9.2], [-62, 9.2], [-69.6, 9.2], [-71.3, 8.2]], A, BOAT - 0.15, { eave: 0, thick: 0.01 });
  for (const s of SIDES) {
    along(part, spread(40.6, 70.6, 1.5).filter((_, i) => i % 7 !== 3), A + 1.6, s * 9.32, 0.62, 0.95, { bars: true });
    along(part, spread(30, 37.6, 2.5), A + 1.5, s * 9.12, 1.05, 1.75, { arched: true, bronze: true, bars: true });
    along(part, [20.6, 23.4, 26.4], A + 1.5, s * 5.92, 0.95, 1.6, { arched: true, bronze: true, bars: true });
    for (const [x0, x1, z] of [[-11.4, 18.9, 9.62], [-62, -41.7, 9.52]] as const) for (let i = 0; i < 3; i++) for (const t of [0.37, 0.63]) pane(part, [x0 + ((x1 - x0) / 3) * (i + t), A + 1.5, s * z], [0, s], 1.05, 1.8, { arched: true, bronze: true, bars: true, lit: 0.85 });
    along(part, [-39.6, -36.8, -34], A + 1.5, s * 9.42, 0.95, 1.6, { arched: true, bronze: true, bars: true });
    along(part, spread(-30.4, -13, 2.9), A + 1.65, s * 5.42, 0.55, 0.9);
    along(part, spread(-69, -63, 1.5), A + 1.5, s * 9.22, 1.15, 1.85, { arched: true, bronze: true, bars: true, lit: 0.9 });
    door(part, [28.9, A, s * 9.12], [0, s]);
    door(part, [-32.6, A, s * 9.42], [0, s]);
    // the side: a bulwark, stanchions at every third frame, and the screen forward
    bulwark(part, run(-78.1, 75.3, A, () => s * (WIDE - 0.05)), 1.1);
    for (const x of spread(-70.9, 14, 2.74)) part.beam("house", [x, A + 1.1, s * (WIDE - 0.05)], [x, BOAT - 0.1, s * (WIDE - 0.05)], 0.16, 0.12, [1, 0, 0], WHITE);
    const xs = spread(16.8, 75.3, 2.785);
    for (let i = 0; i + 1 < xs.length; i++) {
      const [a, b] = [xs[i], xs[i + 1]];
      part.flat("house", [[a, A + 1.05, s * WIDE], [b, A + 1.05, s * WIDE], [b, BOAT - 0.1, s * WIDE], [a, BOAT - 0.1, s * WIDE]], WHITE, [0, 0, s]);
      for (const t of [0.27, 0.73]) pane(part, [mix(a, b, t), A + 1.86, s * WIDE], [0, s], 1.02, 1.12, { lit: 0.7, bars: true });
      part.beam("house", [a, A, s * (WIDE + 0.03)], [a, BOAT, s * (WIDE + 0.03)], 0.1, 0.08, [1, 0, 0], shade(WHITE, 0.93));
    }
    // the plated edges of the two decks
    for (const [y, x0, x1] of [[A, -78.1, 75.3], [BOAT, -71, 73.2]] as const) for (const [p, q] of pairs(run(x0, x1, y - 0.12, () => s * WIDE, 9))) part.beam("house", p, q, 0.34, 0.1, [0, 1, 0], shade(WHITE, 0.97));
    // the two expansion joints
    for (const x of [-20.7, 47]) part.beam("shell", [x, B + 0.05, s * (WIDE + 0.02)], [x, BOAT, s * (WIDE + 0.02)], 0.05, 0.07, [1, 0, 0], "#8b8a83");
    // deck chairs and benches
    for (const x of spread(-28, 13, 2.2)) if (chance(x, s) < 0.7) bench(part, x, A, s * (Math.abs(x + 21) < 10 ? 5.95 : 10.4), 1.5);
  }
  // the front of the house, under the bridge
  part.flat("house", [[75.3, A, -WIDE], [75.3, A, WIDE], [75.3, BOAT - 0.1, WIDE], [75.3, BOAT - 0.1, -WIDE]], WHITE, [1, 0, 0]);
  across(part, 75.31, spread(-12.9, 12.9, 1.72), A + 1.75, 0.72, 0.95, 1, { bars: true });
  part.flat("house", [[71.95, A, -9.3], [71.95, A, 9.3], [71.95, BOAT, 9.3], [71.95, BOAT, -9.3]], WHITE, [1, 0, 0]);
  bulwark(part, [[-78.05, A, -WIDE], [-78.05, A, -8.7]], 1.1);
  bulwark(part, [[-78.05, A, 8.7], [-78.05, A, WIDE]], 1.1);
  for (const s of SIDES) rail(part, [[-78.1, A, s * 8.6], [-82.5, A, s * 8.6], [-82.6, A, s * 5.8], [-88, A, s * 5.8], [-88.1, A, s * 2.6], [-91.7, A, s * 2.6]]);
  rail(part, [[-91.7, A, -2.6], [-91.7, A, 2.6]]);
  house(part, [[-91, -3.2], [-82.8, -3.2], [-82.8, 3.2], [-91, 3.2]], B, A - 0.12, { eave: 0, thick: 0.01 });
  for (const s of SIDES) along(part, [-89.5, -87.4, -85.3], B + 1.6, s * 3.22, 0.5, 0.6);
  for (const s of SIDES) rail(part, run(-90.5, -86.3, B, (x) => s * Math.min(sideAt(x) - 0.2, 6), 3));
}
export function pairs<T>(list: readonly T[]): (readonly [T, T])[] {
  return list.slice(1).map((q, i) => [list[i], q] as const);
}

export function boatDeck(part: Part): void {
  const roof = 31.3;
  // the officers' quarters round the first funnel, with the wheelhouse before them
  house(part, box(39.1, 69.2, -6.95, 6.95), BOAT, roof, { eave: 0.25 });
  for (const s of SIDES) {
    along(part, spread(40.6, 68, 2.1), BOAT + 1.65, s * 6.97, 0.6, 0.85, { bars: true });
    for (const x of [45.6, 56, 66.6]) door(part, [x + 0.1, BOAT, s * 7.0], [0, s]);
    rail(part, [[39.4, roof + 0.12, s * 6.9], [54, roof + 0.12, s * 6.9], [69, roof + 0.12, s * 6.9]], { high: 0.95, bars: 2, gap: 2.4 });
  }
  const curveOut = (x: number, bulge: number, z: number, n = 8): P2[] => steps(n, -1, 1).map((t): P2 => [x + bulge * (1 - t * t), t * z]);
  house(part, [[68.6, -4.6], ...curveOut(70.2, 1.1, 4.6), [68.6, 4.6]], BOAT, roof + 0.15, { eave: 0.2, wall: shade(WHITE, 0.99) });
  for (const t of [-0.78, -0.4, 0, 0.4, 0.78]) pane(part, [70.2 + 1.1 * (1 - t * t) + 0.02, BOAT + 1.75, t * 4.6], [1, t * 0.48], 1.1, 1, { bars: false, lit: 0.2, frame: WOOD });
  // the navigating bridge: closed in amidships, open at the wings, with a cab at each end
  const front = curveOut(74.2, 1.7, 9.4, 12);
  const low: V3[] = front.map(([x, z]): V3 => [x, BOAT, z]);
  for (const [a, b] of pairs(low)) {
    part.beam("house", [a[0], BOAT + 0.62, a[2]], [b[0], BOAT + 0.62, b[2]], 1.24, 0.09, [0, 1, 0], WHITE);
    part.beam("house", [a[0], BOAT + 2.45, a[2]], [b[0], BOAT + 2.45, b[2]], 0.32, 0.09, [0, 1, 0], WHITE);
    const out: P2 = [Math.abs(b[2] - a[2]), -(b[0] - a[0]) * Math.sign(b[2] - a[2] || 1)];
    pane(part, [(a[0] + b[0]) / 2, BOAT + 1.77, (a[2] + b[2]) / 2], out, 1.22, 0.96, { frame: WOOD, lit: 0.15 });
  }
  const canopy = [[70.8, -9.5], ...curveOut(74.5, 1.8, 9.5, 12), [70.8, 9.5]] as P2[];
  house(part, canopy, BOAT + 2.6, BOAT + 2.78, { eave: 0.1, thick: 0.08, wall: WHITE });
  for (const s of SIDES) {
    for (const x of [70.9, 72.6, 74.1]) part.beam("house", [x, BOAT, s * 9.35], [x, BOAT + 2.6, s * 9.35], 0.12, 0.12, [1, 0, 0], WHITE);
    bulwark(part, [[74.2, BOAT, s * 9.4], [73.7, BOAT, s * 11.4], [73.4, BOAT, s * 13.2]], 1.3);
    house(part, box(71.6, 73.7, s > 0 ? 13.1 : -14.95, s > 0 ? 14.95 : -13.1), BOAT, BOAT + 2.55, { eave: 0.12 });
    across(part, 73.71, [s * 13.6, s * 14.45], BOAT + 1.75, 0.62, 0.85, 1, { frame: WOOD, lit: 0 });
    pane(part, [72.65, BOAT + 1.75, s * 14.96], [0, s], 1.3, 0.85, { frame: WOOD, lit: 0 });
    // the side lights on the bridge ends
    part.beam("bronze", [73.9, BOAT + 0.9, s * 15.0], [73.9, BOAT + 1.3, s * 15.0], 0.3, 0.3, [1, 0, 0], BRASS);
    part.beam("house", [71.6, BOAT, s * WIDE], [69.6, BOAT, s * WIDE], 0.3, 0.05, [0, 0, 1], WHITE);
    rail(part, [[69.8, BOAT, s * (WIDE - 0.1)], [71.6, BOAT, s * (WIDE - 0.1)]], { teak: true });
  }
  // the binnacle and telegraphs before the wheelhouse
  for (const z of [-4.2, -2.1, 2.1, 4.2]) part.turn("bronze", { at: [73, z], segs: 10, profile: [[0.16, BOAT], [0.1, BOAT + 0.15], [0.09, BOAT + 0.9], [0.24, BOAT + 1], [0.24, BOAT + 1.35], [0.01, BOAT + 1.42]], colour: BRASS });
  part.turn("bronze", { at: [73, 0], segs: 12, profile: [[0.3, BOAT], [0.24, BOAT + 1], [0.34, BOAT + 1.15], [0.2, BOAT + 1.5], [0.01, BOAT + 1.6]], colour: BRASS });

  // the first class entrance with its dome of glass, and the gymnasium
  house(part, box(29.1, 39.1, -8.7, 8.7), BOAT, roof, { eave: 0.2 });
  for (const s of SIDES) {
    along(part, [30.8, 33.6, 36.6], BOAT + 1.5, s * 8.72, 0.95, 1.6, { arched: true, bronze: true, bars: true });
    door(part, [38.2, BOAT, s * 8.72], [0, s]);
    rail(part, [[29.3, roof + 0.12, s * 8.6], [38.9, roof + 0.12, s * 8.6]], { high: 0.95, bars: 2, gap: 2.4 });
  }
  dome(part, 34, 0, roof + 0.1, 3.4, 2.7, 1.15);
  house(part, box(15, 29.1, -3.4, 3.4), BOAT, roof, { eave: 0.2 });
  house(part, box(15.2, 28.9, 3.5, 8.1), BOAT, roof - 0.15, { eave: 0.2 });
  along(part, spread(16.6, 27.6, 1.83), BOAT + 1.5, 8.12, 0.95, 1.65, { arched: true, bronze: true, bars: true, lit: 0.9 });
  along(part, [17, 20, 23, 26], BOAT + 1.7, -3.42, 0.5, 0.6);
  rail(part, [[15.2, roof, 8], [28.8, roof, 8]], { high: 0.95, bars: 2, gap: 2.4 });
  rail(part, [[28.8, roof + 0.12, -3.3], [15.2, roof + 0.12, -3.3]], { high: 0.95, bars: 2, gap: 2.4 });

  // the raised roof over the lounge, and the standard compass on its platform amidships
  const raised = (x0: number, x1: number) => {
    house(part, box(x0, x1, -9.4, 9.4), BOAT, BOAT + 0.8, { eave: 0.06, roof: "#aaa69a" });
    for (const s of SIDES) rail(part, spread(x0, x1, 8).map((x): V3 => [x, BOAT + 0.92, s * 9.3]), { high: 0.95, bars: 2, gap: 2.4 });
  };
  raised(-11.3, 14.8);
  raised(-61.8, -41.7);
  const top = BOAT + 3.9;
  for (const s of SIDES) for (const e of SIDES) part.beam("house", [4.5 + e * 1.5, BOAT + 0.9, s * 1.5], [4.5 + e * 0.85, top, s * 0.85], 0.13, 0.13, [1, 0, 0], WHITE);
  for (const s of SIDES) part.beam("house", [3.1, BOAT + 1, s * 1.45], [5.35, top, s * 0.9], 0.07, 0.07, [0, 0, 1], WHITE);
  house(part, box(3.4, 5.6, -1.1, 1.1), top, top + 0.1, { eave: 0.02, thick: 0.05, roof: TEAK });
  rail(part, [[3.4, top + 0.1, -1.1], [5.6, top + 0.1, -1.1], [5.6, top + 0.1, 1.1], [3.4, top + 0.1, 1.1], [3.4, top + 0.1, -1.1]], { gap: 1.1 });
  part.turn("bronze", { at: [4.5, 0], segs: 12, profile: [[0.28, top + 0.1], [0.2, top + 1], [0.32, top + 1.1], [0.32, top + 1.35], [0.01, top + 1.6]], colour: BRASS });
  part.beam("house", [1.2, BOAT + 0.9, 0], [3.4, top + 0.1, 0], 0.7, 0.08, [0, 0, 1], shade(WHITE, 0.9));

  // the third funnel's casing, the tank room, the after dome, the fourth funnel's casing and the second class entrance
  house(part, box(-20.8, -6.9, -3.4, 3.4), BOAT, roof, { eave: 0.2 });
  house(part, box(-19, -11.4, 3.5, 7.5), BOAT, roof - 0.5, { eave: 0.15 });
  house(part, box(-19, -16, -5.6, -3.5), BOAT, roof - 0.5, { eave: 0.15 });
  house(part, box(-32.7, -24.3, -6.8, 6.8), BOAT, roof + 0.35, { eave: 0.2 });
  house(part, box(-30.6, -24.7, -3.2, 3.2), roof + 0.47, roof + 1.75, { eave: 0.15 });
  house(part, box(-55.6, -44.4, -3.1, 3.1), BOAT + 0.9, roof, { eave: 0.2 });
  house(part, box(-71, -62.6, -2.95, 2.95), BOAT, roof, { eave: 0.2 });
  house(part, box(-69.6, -64.4, -1.9, 1.9), roof + 0.12, 33.7, { eave: 0.15 });
  dome(part, -36, 0, BOAT + 0.05, 2.7, 2.7, 1.5);
  for (const s of SIDES) {
    for (const [x0, x1, z] of [[-20.4, -7.3, 3.3], [-55.2, -44.8, 3.0], [-32.3, -24.7, 6.7]] as const) rail(part, [[x0, x0 < -30 && x0 > -40 ? roof + 0.47 : roof + 0.12, s * z], [x1, x0 < -30 && x0 > -40 ? roof + 0.47 : roof + 0.12, s * z]], { high: 0.95, bars: 2, gap: 2.4 });
    along(part, [-30.8, -28.5, -26.2], BOAT + 1.7, s * 6.82, 0.5, 0.75);
    along(part, spread(-30, -25.4, 1.5), roof + 1.15, s * 3.22, 0.9, 0.7, { lit: 0.8 });
    along(part, [-69.4, -66.8, -64.2], BOAT + 1.6, s * 2.97, 0.7, 1.2, { arched: true, bronze: true });
    along(part, [-52, -48], BOAT + 2, s * 3.12, 0.5, 0.6);
    along(part, [-9, -13], BOAT + 1.7, s * (s > 0 ? 7.52 : 3.42), 0.5, 0.75);
    door(part, [-17.6, BOAT, s * (s > 0 ? 7.52 : 5.62)], [0, s]);
  }
  for (const z of [-1.4, 1.4]) door(part, [-71.02, BOAT, z], [-1, 0]);

  // fans, cowls and skylights over the boiler and engine rooms
  for (const { foot } of FUNNELS) {
    for (const s of SIDES) {
      fan(part, foot + 6.1, s * 1.9, roof + 0.1, 0.8, 1.6);
      if (foot > -40) fan(part, foot - 6, s * 1.9, roof + 0.1, 0.75, 1.45);
      cowl(part, foot + 5.0, s * 2.9, roof + 0.1, 1.3, 0.3);
    }
  }
  for (const [x, z, tall, r] of [[41, 5.2, 1.4, 0.4], [41, -5.2, 1.4, 0.4], [47.5, 5.4, 1, 0.3], [47.5, -5.4, 1, 0.3], [66.4, 5, 0.9, 0.28], [66.4, -5, 0.9, 0.28], [16.4, 0.4, 1.4, 0.4], [-33.6, 5.6, 2.2, 0.42], [-33.6, -5.6, 2.2, 0.42], [-23.2, 4.6, 2.4, 0.45], [-23.2, -4.6, 2.4, 0.45], [-42.6, 5.2, 1.7, 0.42], [-42.6, -5.2, 1.7, 0.42], [-57.4, 4.4, 1.7, 0.4], [-57.4, -4.4, 1.7, 0.4]] as const) cowl(part, x, z, x > 14 && x < 70 ? roof + 0.1 : x < -40 ? BOAT + 0.9 : BOAT, tall, r, [1, z > 0 ? 0.25 : -0.25]);
  for (const [x, z, l, w] of [[-3, 0, 5, 2.2], [9.8, 0, 3.4, 2.2], [-58.6, 0, 2.6, 2.2], [43.4, 2.6, 2.4, 1.6], [43.4, -2.6, 2.4, 1.6]] as const) skylight(part, x, z, x > 14 ? roof + 0.12 : BOAT + 0.92, l, w);
  // the elevator and wireless houses on the officers' roof
  house(part, box(40, 42.4, -1.7, 1.7), roof + 0.12, roof + 1.3, { eave: 0.1 });
  // benches, winches for the boats, and the rails between the two groups of boats
  for (const s of SIDES) {
    for (const x of [-22, -9, -4, 2, 8, 13, 19, 25]) bench(part, x, BOAT, s * 10.3, 2.1);
    for (const x of [28, -38.8]) winch(part, x + 1.4, BOAT, s * 10.6);
    rail(part, run(-28, 28, BOAT, () => s * (WIDE - 0.1), 7), { teak: true });
    rail(part, [[-70.9, BOAT, s * (WIDE - 0.1)], [-69.6, BOAT, s * (WIDE - 0.1)]], { teak: true });
  }
  rail(part, [[-70.9, BOAT, -WIDE + 0.1], [-70.9, BOAT, -7], [-70.9, BOAT, -3.1]], { teak: true });
  rail(part, [[-70.9, BOAT, 3.1], [-70.9, BOAT, 7], [-70.9, BOAT, WIDE - 0.1]], { teak: true });
}

/** A glazed dome, its ribs in iron. */
function dome(part: Part, x: number, z: number, y: number, a: number, b: number, h: number): void {
  const at = (q: number, e: number, g = 1): V3 => [x + Math.cos(q) * a * Math.cos(e) * g, y + 0.35 + Math.sin(e) * h * g, z + Math.sin(q) * b * Math.cos(e) * g];
  const round = steps(20, 0, Math.PI * 2);
  skin(part, "house", [round.map((q): V3 => [x + Math.cos(q) * a * 1.05, y, z + Math.sin(q) * b * 1.05]), round.map((q): V3 => [x + Math.cos(q) * a * 1.02, y + 0.38, z + Math.sin(q) * b * 1.02])], () => WHITE, () => [x, y, z]);
  skin(part, "pane-lit", steps(4, 0, Math.PI / 2 - 0.02).map((e) => round.map((q) => at(q, e))), () => "#5c6a70", () => [x, y - 1, z]);
  for (let i = 0; i < 20; i += 2) part.pipe("house", steps(4, 0, Math.PI / 2).map((e) => at(round[i], e, 1.01)), 0.035, WHITE, 3);
}
function skylight(part: Part, x: number, z: number, y: number, long: number, wide: number): void {
  house(part, box(x - long / 2, x + long / 2, z - wide / 2, z + wide / 2), y, y + 0.45, { eave: 0, thick: 0.01, wall: WOOD });
  for (const s of SIDES) {
    const [a, b] = [x - long / 2, x + long / 2];
    part.flat("pane-lit", [[a, y + 0.47, z + (s * wide) / 2], [b, y + 0.47, z + (s * wide) / 2], [b, y + 0.95, z], [a, y + 0.95, z]], "#3a464e", [0, 1, s]);
    for (const q of spread(a, b, 0.6)) part.beam("house", [q, y + 0.49, z + (s * wide) / 2], [q, y + 0.97, z], 0.06, 0.05, [1, 0, 0], WOOD);
    part.flat("house", [[s > 0 ? b : a, y + 0.45, z - wide / 2], [s > 0 ? b : a, y + 0.45, z + wide / 2], [s > 0 ? b : a, y + 0.95, z]], WOOD, [s, 0, 0]);
  }
}
export function winch(part: Part, x: number, y: number, z: number): void {
  part.beam("shell", [x - 0.9, y + 0.15, z], [x + 0.9, y + 0.15, z], 1.1, 0.25, [0, 0, 1], DARK);
  part.pipe("shell", [[x - 0.75, y + 0.65, z], [x + 0.75, y + 0.65, z]], 0.24, "#4a4d50", 10);
  for (const e of [-0.78, -0.35, 0.35, 0.78]) part.pipe("shell", [[x + e - 0.05, y + 0.65, z], [x + e + 0.05, y + 0.65, z]], 0.42, DARK, 12);
}
