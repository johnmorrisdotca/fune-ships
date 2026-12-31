// What stands on the open decks: pools, slides, coasters, race tracks, courts, gardens, funnels, domes and the people round them. Each is placed by its middle, on a deck whose height is `y`.

import { clamp, helix, type Mesh, mix, oval, type P2, rect, type rng, spline, steps, TAU, type V3 } from "./kit.ts";
import type { Mat } from "./materials.ts";

export type Rng = ReturnType<typeof rng>;
const CLOTHES: readonly Mat[] = ["red", "blue", "white", "yellow", "teal", "pink", "purple", "orange", "dark", "lime"];
const circle = (r: number, n: number, up = 1): P2[] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r * up]);

/** Someone standing, about 1.7 m tall. */
export function person(m: Mesh, r: Rng, x: number, y: number, z: number, child = false) {
  if (!m.fine) return;
  const k = child ? 0.65 : r.range(0.92, 1.06), yaw = r.range(0, TAU);
  const [legs, body] = [r.pick(CLOTHES), r.chance(0.4) ? "skin" : r.pick(CLOTHES)];
  if (m.leave.has("people")) { if (!m.leave.has(m.part)) m.people.push({ x, y, z: z * m.side, child }); return; }
  m.block(legs, x, y, z, 0.24 * k, 0.8 * k, 0.32 * k, yaw); m.block(body, x, y + 0.8 * k, z, 0.26 * k, 0.62 * k, 0.46 * k, yaw); m.block("skin", x, y + 1.46 * k, z, 0.2 * k, 0.24 * k, 0.2 * k, yaw);
}
export function crowd(m: Mesh, r: Rng, n: number, x0: number, x1: number, y: number, z0: number, z1: number, kids = 0.15) { if (m.fine) for (let i = 0; i < n; i++) person(m, r, r.range(x0, x1), y, r.range(z0, z1), r.chance(kids)); }
/** Rows of loungers, some with a towel or a guest on them. They face +x or -x, or +z or -z. */
export function loungers(m: Mesh, r: Rng, x0: number, x1: number, y: number, z0: number, z1: number, face: "x+" | "x-" | "z+" | "z-" = "z+", cloth: Mat = "cloth-blue", full = 0.45) {
  if (!m.fine) return;
  const alongX = face[0] === "z", way = face[1] === "+" ? 1 : -1;
  const [pa, pb] = alongX ? [0.95, 2.5] : [2.5, 0.95];
  const [na, nb] = [Math.max(1, Math.floor(Math.abs(x1 - x0) / pa)), Math.max(1, Math.floor(Math.abs(z1 - z0) / pb))];
  for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
    if (r.chance(0.06)) continue;
    const [cx, cz] = [Math.min(x0, x1) + (i + 0.5) * (Math.abs(x1 - x0) / na), Math.min(z0, z1) + (j + 0.5) * (Math.abs(z1 - z0) / nb)];
    const p = (a: number, b: number, h: number): V3 => (alongX ? [cx + a, y + h, cz + b * way] : [cx + b * way, y + h, cz + a]);
    const mat: Mat = r.chance(0.3) ? "cloth" : cloth;
    m.quad(mat, p(-0.32, -0.35, 0.36), p(0.32, -0.35, 0.36), p(0.32, 0.95, 0.36), p(-0.32, 0.95, 0.36), [0, 1, 0]);
    m.pane(mat, p(-0.32, -0.35, 0.36), p(0.32, -0.35, 0.36), p(0.32, -0.95, 0.8), p(-0.32, -0.95, 0.8));
    m.quad("white", p(-0.32, 0.95, 0.36), p(0.32, 0.95, 0.36), p(0.32, 0.95, 0.05), p(-0.32, 0.95, 0.05), alongX ? [0, 0, way] : [way, 0, 0]);
    if (r.chance(full)) { const b = p(0, 0.2, 0.36), h = p(0, -0.62, 0.62); m.block(r.chance(0.55) ? "skin" : r.pick(CLOTHES), b[0], b[1], b[2], alongX ? 0.4 : 1.3, 0.2, alongX ? 1.3 : 0.4); m.block("skin", h[0], h[1], h[2], 0.22, 0.22, 0.22); }
  }
}
export function umbrella(m: Mesh, x: number, y: number, z: number, r = 1.6, mat: Mat = "cloth", other: Mat = mat) {
  if (!m.fine) { m.turn(mat, x, z, [[r, y + 2.2], [0, y + 2.85]], 8); return; }
  m.rod("steel", [x, y, z], [x, y + 2.7, z], 0.05, 4);
  const n = 8, rim = (i: number): V3 => [x + Math.cos((i / n) * TAU) * r, y + 2.2, z + Math.sin((i / n) * TAU) * r];
  for (let i = 0; i < n; i++) { const c: V3 = [x, y + 2.85, z], [a, b] = [rim(i), rim(i + 1)]; m.pane(i % 2 ? other : mat, c, a, b, c); }
}
export function umbrellas(m: Mesh, x0: number, x1: number, y: number, z: number, n: number, mat: Mat = "cloth", other: Mat = mat, r = 1.6) { for (let i = 0; i < n; i++) umbrella(m, mix(x0, x1, n > 1 ? i / (n - 1) : 0.5), y, z, r, mat, other); }
/** Shaded day beds in a row along the ship. */
export function cabanas(m: Mesh, x0: number, n: number, y: number, z: number, mat: Mat = "cloth", pitch = 4, deep = 3) {
  for (let i = 0; i < n; i++) { const x = x0 + i * pitch, [a, b] = [x + 0.2, x + pitch - 0.4]; m.box(mat, a, b, y + 2.5, y + 2.75, z - deep / 2, z + deep / 2, { under: true }); m.box("cloth-blue", a + 0.5, b - 0.5, y, y + 0.5, z - deep / 3, z + deep / 3); if (m.fine) for (const u of [a + 0.08, b - 0.08]) for (const v of [-1, 1]) m.rod("white", [u, y, z + (v * deep) / 2.1], [u, y + 2.5, z + (v * deep) / 2.1], 0.07, 4); }
}
/** Chairs round small tables. */
export function tables(m: Mesh, r: Rng, x0: number, x1: number, y: number, z0: number, z1: number, shade?: Mat) {
  const [na, nb] = [Math.max(1, Math.floor((x1 - x0) / 3.6)), Math.max(1, Math.floor((z1 - z0) / 3.4))];
  for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const [x, z] = [x0 + (i + 0.5) * ((x1 - x0) / na), z0 + (j + 0.5) * ((z1 - z0) / nb)]; if (m.fine) { m.drum("teak-pale", x, z, 0.5, y + 0.68, y + 0.74, 8); m.block("dark", x, y, z, 0.1, 0.68, 0.1); for (let k = 0; k < 4; k++) { const q = (k / 4) * TAU + 0.5; m.block("teak", x + Math.cos(q), y, z + Math.sin(q), 0.42, 0.45, 0.42, -q); if (r.chance(0.35)) m.block(r.pick(CLOTHES), x + Math.cos(q), y + 0.45, z + Math.sin(q), 0.25, 0.75, 0.42, q); } } if (shade) umbrella(m, x, y, z, 1.7, shade); }
}

/** A pool of any outline with its rim, its shallow step, ladders and swimmers. The water lies just under the rim, `up` metres over the deck. */
export function pool(m: Mesh, r: Rng, y: number, line: readonly P2[], o: { up?: number; rim?: Mat; swimmers?: number; lip?: number; water?: Mat } = {}) {
  const n = line.length, c: P2 = [line.reduce((s, p) => s + p[0], 0) / n, line.reduce((s, p) => s + p[1], 0) / n], up = o.up ?? 0.55, lip = o.lip ?? 0.7;
  const grow = (d: number) => line.map(([x, z]): P2 => { const l = Math.hypot(x - c[0], z - c[1]) || 1; return [x + ((x - c[0]) / l) * d, z + ((z - c[1]) / l) * d]; });
  const [out, step, deep] = [grow(lip), grow(-0.9), grow(-0.95)];
  m.prism(o.rim ?? "tile", out, y, y + up, { open: true, soft: n > 8 });
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; m.quad("white", [out[i][0], y + up, out[i][1]], [out[j][0], y + up, out[j][1]], [line[j][0], y + up, line[j][1]], [line[i][0], y + up, line[i][1]], [0, 1, 0]); m.quad("tile", [line[i][0], y + up, line[i][1]], [line[j][0], y + up, line[j][1]], [line[j][0], y + up - 0.16, line[j][1]], [line[i][0], y + up - 0.16, line[i][1]], [c[0] - line[i][0], 0, c[1] - line[i][1]]); m.quad("water-hot", [line[i][0], y + up - 0.16, line[i][1]], [line[j][0], y + up - 0.16, line[j][1]], [step[j][0], y + up - 0.16, step[j][1]], [step[i][0], y + up - 0.16, step[i][1]], [0, 1, 0]); }
  m.fan(o.water ?? "water", deep.length ? step : line, y + up - 0.16);
  if (!m.fine) return;
  for (const i of [0, n >> 1]) { const [x, z] = line[i]; for (const e of [-0.3, 0.3]) m.tube("steel", [[x + e, y + up - 0.4, z], [x + e, y + up + 0.8, z], [x + e + (x - c[0]) * 0.02, y + up + 0.8, z + Math.sign(z - c[1] || 1) * 0.7], [x + e, y + up, z + Math.sign(z - c[1] || 1) * 0.8]], 0.04, 4); }
  const s = o.swimmers ?? 5;
  for (let i = 0; i < s; i++) { const p = line[Math.floor(r.next() * n)], k = r.range(0.1, 0.78), [x, z] = [mix(c[0], p[0], k), mix(c[1], p[1], k)]; m.block(r.chance(0.6) ? "skin" : r.pick(CLOTHES), x, y + up - 0.2, z, 0.3, 0.22, 0.5, r.range(0, TAU)); m.block("skin", x, y + up, z, 0.2, 0.24, 0.2); }
}
/** A round hot tub with people sitting in it. */
export function tub(m: Mesh, r: Rng, x: number, y: number, z: number, rad = 2.1, up = 1) {
  const s = m.fine ? 20 : 10;
  m.turn("tile", x, z, [[rad + 0.55, y], [rad + 0.5, y + up]], s); m.turn("white", x, z, [[rad + 0.55, y + up], [rad + 0.55, y + up + 0.1], [rad, y + up + 0.1], [rad, y + up - 0.15]], s); m.fan("water-hot", oval(x, z, rad, rad, s), y + up - 0.1);
  if (m.fine) for (let i = 0; i < 5; i++) if (r.chance(0.6)) { const q = (i / 5) * TAU + 0.3; m.block("skin", x + Math.cos(q) * rad * 0.72, y + up - 0.2, z + Math.sin(q) * rad * 0.72, 0.3, 0.4, 0.45, -q); m.block("skin", x + Math.cos(q) * rad * 0.72, y + up + 0.2, z + Math.sin(q) * rad * 0.72, 0.2, 0.24, 0.2); }
  if (m.fine) m.box("tile", x - 0.9, x + 0.9, y, y + up * 0.5, z + rad + 0.4, z + rad + 1.4);
}

/** A slide along a path: a closed tube, or an open half-pipe. Its colour can change along the way, and posts hold it up from the deck. */
export function slide(m: Mesh, path: readonly V3[], rad: number, mat: Mat, o: { open?: boolean; other?: Mat; deck?: number; every?: number; posts?: Mat } = {}) {
  const sides = m.fine ? 12 : 6, paint = (i: number) => (o.other && Math.floor(i / 6) % 2 ? o.other : mat);
  if (o.open) { const half = steps(sides, Math.PI * 0.98, TAU + 0.06).map((q): P2 => [Math.cos(q) * rad, Math.sin(q) * rad]); m.sweep((i) => paint(i), path, [...half, ...half.map(([a, b]): P2 => [a * 0.88, b * 0.88]).reverse()]); m.sweep("water-hot", path, [[-0.3 * rad, -0.84 * rad], [0.3 * rad, -0.84 * rad], [0, -0.8 * rad]]); }
  else m.sweep((i) => paint(i), path, circle(rad, sides), { round: true });
  // flanges where its lengths are bolted together
  if (m.fine && !o.open) for (let i = 4; i + 2 < path.length; i += 6) m.sweep(paint(i), [path[i], [mix(path[i][0], path[i + 1][0], 0.18), mix(path[i][1], path[i + 1][1], 0.18), mix(path[i][2], path[i + 1][2], 0.18)]], circle(rad * 1.12, sides), { round: true });
  if (o.deck !== undefined) { const e = o.every ?? 8; for (let i = e >> 1; i < path.length - 2; i += e) { const [x, y, z] = path[i]; if (y - rad - o.deck > 1) { m.rod(o.posts ?? "white", [x, o.deck, z], [x, y - rad * 0.95, z], 0.16, 6); } } }
}
/** The stairs and platforms that slides start from. */
export function tower(m: Mesh, x: number, y: number, z: number, h: number, o: { w?: number; roof?: Mat; floors?: number; posts?: Mat } = {}) {
  const w = (o.w ?? 7) / 2, n = o.floors ?? Math.max(2, Math.round(h / 3)), posts = o.posts ?? "white";
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(posts, x + a * w - 0.2, x + a * w + 0.2, y, y + h + 2.9, z + b * w - 0.2, z + b * w + 0.2);
  for (let i = 1; i <= n; i++) {
    const f = y + (i * h) / n; m.box("deck-grey", x - w, x + w, f - 0.2, f, z - w, z + w, { under: true });
    if (!m.fine) continue;
    for (const s of [-1, 1]) { m.pane("rail-glass", [x - w, f, z + s * w], [x + w, f, z + s * w], [x + w, f + 1.1, z + s * w], [x - w, f + 1.1, z + s * w]); m.rod("steel", [x - w, f + 1.1, z + s * w], [x + w, f + 1.1, z + s * w], 0.05); m.rod("steel", [x + s * w, f + 1.1, z - w], [x + s * w, f + 1.1, z + w], 0.05); }
    // a flight of stairs, from side to side by turns
    const s = i % 2 ? 1 : -1, g = f - h / n, k = 9; for (let j = 0; j < k; j++) { const u = mix(-s * w * 0.8, s * w * 0.8, j / k); m.box("grey", x + Math.min(u, u + s * 0.35 * w / 2), x + Math.max(u, u + s * 0.35 * w / 2), g + ((j + 1) * h) / n / k - 0.1, g + ((j + 1) * h) / n / k, z + w + 0.1, z + w + 1.3, { under: true }); }
  }
  if (o.roof) { const t = y + h + 2.9; m.prism(o.roof, rect(x - w - 0.7, x + w + 0.7, z - w - 0.7, z + w + 0.7), t, t + 1.7, { taper: 0.12, under: true }); }
}
/** A shallow splash garden: jets, mushrooms, a frame of climbing decks, small slides and a bucket that tips. */
export function splash(m: Mesh, r: Rng, x0: number, x1: number, y: number, z0: number, z1: number, o: { ground?: Mat; bucket?: boolean; colours?: readonly Mat[] } = {}) {
  const col = o.colours ?? (["red", "yellow", "teal", "blue", "orange", "lime"] as const), [cx, cz, w, d] = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, Math.abs(z1 - z0)];
  m.prism(o.ground ?? "aqua", oval(cx, cz, w / 2, d / 2, 28, 3.4), y, y + 0.12); if (m.fine) for (let i = 0; i < 7; i++) m.fan(r.pick(["water-hot", "blue", "yellow", "water"] as const), oval(r.range(x0 + 2, x1 - 2), r.range(z0 + 1.4, z1 - 1.4), r.range(0.6, 1.5), r.range(0.5, 1.1), 14), y + 0.13 + i * 0.004);
  const s = Math.min(w, d) * 0.21, h = 2.6;
  for (const [i, a] of [-1, 1].entries()) {
    const x = cx + a * w * 0.17; for (const u of [-1, 1]) for (const v of [-1, 1]) m.rod(col[(i + 1) % col.length], [x + u * s, y, cz + v * s], [x + u * s, y + h + 2.6, cz + v * s], 0.14, 6);
    m.box(col[i], x - s, x + s, y + h - 0.2, y + h, cz - s, cz + s, { under: true }); m.prism(col[(i + 2) % col.length], oval(x, cz, s * 1.45, s * 1.45, 8), y + h + 2.5, y + h + 3.8, { taper: 0.05, under: true });
    if (m.fine) for (const v of [-1, 1]) m.pane(col[(i + 3) % col.length], [x - s, y + h, cz + v * s], [x + s, y + h, cz + v * s], [x + s, y + h + 0.95, cz + v * s], [x - s, y + h + 0.95, cz + v * s]);
    slide(m, spline([[x + a * s, y + h + 0.35, cz], [x + a * (s + 1.6), y + h - 0.2, cz + 0.6], [x + a * (s + 2.8), y + 1.2, cz + 2 * a], [x + a * (s + 2.6), y + 0.5, cz + 3.6 * a]], 0.8), 0.45, col[(i + 4) % col.length], { open: true });
  }
  m.box(col[3 % col.length], cx - w * 0.17 + s, cx + w * 0.17 - s, y + h - 0.26, y + h - 0.06, cz - 0.7, cz + 0.7, { under: true });
  if (o.bucket !== false) { m.rod("steel", [cx, y, cz - 1.4], [cx, y + 8, cz - 1.4], 0.16, 6); m.rod("steel", [cx, y, cz + 1.4], [cx, y + 8, cz + 1.4], 0.16, 6); m.rod("steel", [cx, y + 7.6, cz - 1.5], [cx, y + 7.6, cz + 1.5], 0.1, 5); m.turn(col[0], cx, cz, [[0.7, y + 6.2], [1.15, y + 8.3], [1.2, y + 8.4], [1.05, y + 8.4], [0, y + 8]], 12, [0.18, 0]); }
  if (m.fine) for (let i = 0; i < 5; i++) { const [x, z] = [mix(x0 + 1.5, x1 - 1.5, i / 4), i % 2 ? z0 + 1.4 : z1 - 1.4]; m.rod(col[i % col.length], [x, y, z], [x, y + 2.2, z], 0.1, 6); if (i % 2) { m.turn(col[(i + 2) % col.length], x, z, [[1.1, y + 2], [0.8, y + 2.5], [0, y + 2.75]], 12); m.turn("foam", x, z, [[1.1, y + 0.12], [1.05, y + 2]], 10); } else m.tube(col[(i + 1) % col.length], helix(x, z, 0.6, y + 2.2, y + 2.3, 0.95, 0, 10).map(([a, b, c]): V3 => [a, b + (a - x) + 0.6, c]), 0.1, 6); }
  crowd(m, r, Math.round((w * d) / 26), x0 + 1, x1 - 1, y + 0.12, z0 + 1, z1 - 1, 0.8);
}

/** A steel coaster on a closed path: two rails and a spine with its ties, columns under it and cars on it. */
export function coaster(m: Mesh, path: readonly V3[], deck: number, o: { rail?: Mat; column?: Mat; cars?: readonly number[] } = {}) {
  const rail = o.rail ?? "funnel-blue", ring = [...path];
  for (const s of [-0.55, 0.55]) m.sweep(rail, ring, circle(0.11, m.fine ? 6 : 4).map(([u, v]): P2 => [u + s, v]), {});
  m.sweep(rail, ring, circle(0.26, m.fine ? 8 : 4).map(([u, v]): P2 => [u, v - 0.6]), { });
  const side = (i: number): P2 => { const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; };
  if (m.fine) for (let i = 0; i < path.length; i++) { const [x, y, z] = path[i], [u, v] = side(i); for (const s of [-0.55, 0.55]) m.rod(rail, [x + u * s, y, z + v * s], [x, y - 0.6, z], 0.06, 3); }
  for (let i = 3; i < path.length - 2; i += 8) { const [x, y, z] = path[i], [u, v] = side(i); if (y - deck < 1.2) continue; m.rod(o.column ?? "white", [x + u * 1.5, deck, z + v * 1.5], [x + u * 1.5, y - 0.4, z + v * 1.5], 0.2, 8); m.rod(o.column ?? "white", [x + u * 1.5, y - 0.6, z + v * 1.5], [x, y - 0.65, z], 0.16, 6); }
  for (const c of o.cars ?? [0.3]) { const i = Math.floor(c * (path.length - 2)), [a, b] = [path[i], path[i + 1]], yaw = Math.atan2(b[2] - a[2], b[0] - a[0]); m.block("red", a[0], a[1] + 0.12, a[2], 2.4, 0.55, 1.05, yaw); m.block("black", a[0], a[1] + 0.62, a[2], 1.2, 0.5, 0.85, yaw); if (m.fine) for (const k of [-0.25, 0.4]) { m.block("yellow", a[0] + Math.cos(yaw) * k, a[1] + 0.9, a[2] + Math.sin(yaw) * k, 0.35, 0.6, 0.45, yaw); m.block("skin", a[0] + Math.cos(yaw) * k, a[1] + 1.5, a[2] + Math.sin(yaw) * k, 0.22, 0.25, 0.22, yaw); } }
}
/** Pedal cars or gliders under a hanging rail that runs round a loop on tall frames. */
export function skyride(m: Mesh, path: readonly V3[], deck: number, o: { rail?: Mat; car?: readonly Mat[]; n?: number; lanes?: number; seat?: boolean } = {}) {
  for (const s of (o.lanes ?? 2) === 2 ? [-0.9, 0.9] : [0]) m.sweep(o.rail ?? "white", path, rect(s - 0.16, s + 0.16, -0.3, 0.3), { closed: true });
  for (let i = 2; i < path.length - 1; i += 7) { const [x, y, z] = path[i], [a, b] = [path[i - 1], path[i + 1]], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, [u, v] = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; m.rod("white", [x + u * 2.3, deck, z + v * 2.3], [x + u * 2.3, y + 0.9, z + v * 2.3], 0.2, 8); m.rod("white", [x + u * 2.4, y + 0.9, z + v * 2.4], [x - u * 1.2, y + 0.55, z - v * 1.2], 0.17, 6); }
  const n = o.n ?? 6; for (let k = 0; k < n; k++) { const i = Math.floor(((k + 0.35) / n) * (path.length - 2)), [a, b] = [path[i], path[i + 1]], yaw = Math.atan2(b[2] - a[2], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, s = (o.lanes ?? 2) === 2 ? (k % 2 ? 0.9 : -0.9) : 0; const [x, z] = [a[0] - ((b[2] - a[2]) / l) * s, a[2] + ((b[0] - a[0]) / l) * s], c = (o.car ?? ["red", "blue", "yellow"])[k % (o.car?.length ?? 3)]; m.rod("steel", [x, a[1] - 0.2, z], [x, a[1] - 1.5, z], 0.05, 4); m.block(c, x, a[1] - 2.6, z, 2, 0.35, 0.6, yaw, { under: true }); if (m.fine) { m.block("yellow", x, a[1] - 2.25, z, 0.4, 0.6, 0.4, yaw); m.block("skin", x, a[1] - 1.65, z, 0.22, 0.25, 0.22, yaw); } m.block(c, x, a[1] - 1.55, z, 2.2, 0.08, 0.8, yaw, { under: true }); }
}
/** A race track: a dark road with a striped kerb, a fence and karts, on legs where it is over the deck. */
export function raceway(m: Mesh, r: Rng, path: readonly V3[], deck: number, o: { wide?: number; karts?: number } = {}) {
  const w = (o.wide ?? 5) / 2;
  m.sweep((_, i) => (i === 0 ? "dark" : "white"), path, [[-w, 0], [w, 0], [w, -0.45], [-w, -0.45]].map(([a, b]): P2 => [a, b]));
  for (const s of [-1, 1]) { m.sweep((i) => (Math.floor(i / 2) % 2 ? "red" : "white"), path, rect(s * w - 0.28, s * w + 0.28, -0.06, 0.5)); if (m.fine) { m.sweep("rail-blue", path, [[s * (w + 0.25), 0.5], [s * (w + 0.25), 1.7]], { closed: false }); m.sweep("rail-blue", path, [[s * (w + 0.26), 1.7], [s * (w + 0.26), 0.5]], { closed: false }); m.sweep("neon-blue", path, rect(s * (w + 0.25) - 0.06, s * (w + 0.25) + 0.06, 1.68, 1.82)); } }
  for (let i = 3; i < path.length; i += 6) if (path[i][1] - deck > 1.5) m.rod("white", [path[i][0], deck, path[i][2]], [path[i][0], path[i][1] - 0.4, path[i][2]], 0.25, 8);
  const n = o.karts ?? 9; for (let k = 0; k < n; k++) { const i = Math.floor(((k + r.range(0, 0.6)) / n) * (path.length - 2)), [a, b] = [path[i], path[i + 1]], yaw = Math.atan2(b[2] - a[2], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, s = r.range(-w * 0.5, w * 0.5), [x, z] = [a[0] - ((b[2] - a[2]) / l) * s, a[2] + ((b[0] - a[0]) / l) * s], c = (["red", "yellow", "blue", "white", "lime"] as const)[k % 5]; m.block("black", x, a[1] + 0.05, z, 1.9, 0.22, 1.3, yaw); m.block(c, x, a[1] + 0.2, z, 1.6, 0.25, 0.8, yaw); m.block("dark", x, a[1] + 0.4, z, 0.4, 0.55, 0.45, yaw); m.block(c, x, a[1] + 0.95, z, 0.28, 0.28, 0.28, yaw); }
}
/** A ball court in a cage of netting. */
export function court(m: Mesh, x0: number, x1: number, y: number, z0: number, z1: number, o: { ground?: Mat; inner?: Mat; net?: number } = {}) {
  const h = o.net ?? 5, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, line = (a: number, b: number, c: number, d: number) => m.quad("white", [a, y + 0.2, c], [b, y + 0.2, c], [b, y + 0.2, d], [a, y + 0.2, d], [0, 1, 0]);
  m.box(o.ground ?? "deck-blue", x0, x1, y, y + 0.06, z0, z1); m.quad(o.inner ?? "deck-green", [x0 + 1.4, y + 0.13, z0 + 1.2], [x1 - 1.4, y + 0.13, z0 + 1.2], [x1 - 1.4, y + 0.13, z1 - 1.2], [x0 + 1.4, y + 0.13, z1 - 1.2], [0, 1, 0]);
  if (m.fine) { line(x0 + 1.4, x1 - 1.4, z0 + 1.2, z0 + 1.32); line(x0 + 1.4, x1 - 1.4, z1 - 1.32, z1 - 1.2); line(x0 + 1.4, x0 + 1.52, z0 + 1.2, z1 - 1.2); line(x1 - 1.52, x1 - 1.4, z0 + 1.2, z1 - 1.2); line(cx - 0.06, cx + 0.06, z0 + 1.2, z1 - 1.2); m.turn("white", cx, cz, [[1.9, y + 0.2], [1.75, y + 0.21]], 24);
    for (const s of [-1, 1]) { const e = s < 0 ? x0 + 1.4 : x1 - 1.4; line(Math.min(e, e - s * 4.5), Math.max(e, e - s * 4.5), cz - 1.9, cz - 1.8); line(Math.min(e, e - s * 4.5), Math.max(e, e - s * 4.5), cz + 1.8, cz + 1.9); m.rod("grey", [e, y, cz], [e, y + 3.3, cz], 0.1, 6); m.block("white", e - s * 0.7, y + 2.8, cz, 0.08, 1.1, 1.7); m.rod("grey", [e, y + 3.2, cz], [e - s * 0.7, y + 3.2, cz], 0.06); m.tube("orange", helix(e - s * 1, cz, 0.24, y + 3.02, y + 3.02, 1, 0, 10), 0.03, 4); } }
  const np = Math.max(2, Math.round((x1 - x0) / 4)), nq = Math.max(2, Math.round((z1 - z0) / 4)), post = (x: number, z: number) => m.rod("white", [x, y, z], [x, y + h, z], 0.09, 5);
  for (let i = 0; i <= np; i++) for (const z of [z0, z1]) post(mix(x0, x1, i / np), z); for (let i = 1; i < nq; i++) for (const x of [x0, x1]) post(x, mix(z0, z1, i / nq));
  const ups = m.fine ? steps(6, 0.08, 1) : [1]; for (const k of ups) { const t = k === 1 ? 0.08 : 0.025; for (const z of [z0, z1]) m.rod("white", [x0, y + h * k, z], [x1, y + h * k, z], t, 3); for (const x of [x0, x1]) m.rod("white", [x, y + h * k, z0], [x, y + h * k, z1], t, 3); }
}
/** A course of ropes: masts with small platforms, joined by lines, planks and nets, on two levels. */
export function ropes(m: Mesh, r: Rng, x0: number, x1: number, y: number, z0: number, z1: number, o: { mast?: Mat; pad?: Mat; high?: number } = {}) {
  const [na, nb] = [Math.max(2, Math.round((x1 - x0) / 6)), Math.max(2, Math.round((z1 - z0) / 6))], hi = o.high ?? 9, at = (i: number, j: number): P2 => [mix(x0, x1, i / na), mix(z0, z1, j / nb)];
  for (let i = 0; i <= na; i++) for (let j = 0; j <= nb; j++) { const [x, z] = at(i, j); m.rod(o.mast ?? "blue", [x, y, z], [x, y + hi, z], 0.17, 7);
    for (const f of [hi * 0.36, hi * 0.68]) { m.prism(o.pad ?? "yellow", oval(x, z, 0.8, 0.8, 8), y + f - 0.12, y + f, { under: true });
      for (const [di, dj] of [[1, 0], [0, 1]]) { if (i + di > na || j + dj > nb) continue; const [u, v] = at(i + di, j + dj); m.rod("grey", [x, y + f + 2.1, z], [u, y + f + 2.1, v], 0.03, 3); const kind = r.next(); if (kind < 0.35) m.rod("teak", [x, y + f - 0.05, z], [u, y + f - 0.05, v], 0.11, 4); else if (kind < 0.75 && m.fine) for (let k = 1; k < 9; k++) { const [p, q] = [mix(x, u, k / 9), mix(z, v, k / 9)]; m.block("teak", p, y + f - 0.15, q, di ? 0.28 : 0.9, 0.08, di ? 0.9 : 0.28); m.rod("grey", [p, y + f, q], [p, y + f + 2.1, q], 0.02, 3); } else m.rod("grey", [x, y + f, z], [u, y + f, v], 0.05, 3); if (r.chance(0.16)) person(m, r, mix(x, u, 0.5), y + f, mix(z, v, 0.5)); } } }
  for (let i = 0; i <= na; i++) m.rod("white", [at(i, 0)[0], y + hi, z0], [at(i, 0)[0], y + hi, z1], 0.08, 4);
}
/** A wall to climb, with coloured holds. */
export function climb(m: Mesh, r: Rng, x: number, y: number, z: number, w: number, h: number, yaw = 0, mat: Mat = "grey") {
  m.block(mat, x, y, z, 1.4, h, w, yaw); m.block(mat, x, y + h * 0.55, z, 2.3, h * 0.3, w * 0.55, yaw, { under: true });
  if (m.fine) for (let i = 0; i < 70; i++) for (const s of [-1, 1]) { const v = r.range(-w / 2, w / 2), u = r.range(0.5, h - 0.3), out = u > h * 0.55 && u < h * 0.85 && Math.abs(v) < w * 0.27 ? 1.2 : 0.75; m.block(r.pick(["red", "yellow", "lime", "blue", "pink"] as const), x + Math.cos(yaw) * s * out - Math.sin(yaw) * v, y + u, z + Math.sin(yaw) * s * out + Math.cos(yaw) * v, 0.18, 0.18, 0.22, yaw); }
}
/** A small golf course: greens of odd shapes with their flags. */
export function golf(m: Mesh, r: Rng, x0: number, x1: number, y: number, z0: number, z1: number, n = 9) {
  m.box("sand", x0, x1, y, y + 0.05, z0, z1); const cols = Math.max(1, Math.round(Math.sqrt((n * (x1 - x0)) / (z1 - z0)))), rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) { const [cx, cz] = [mix(x0, x1, ((i % cols) + 0.5) / cols), mix(z0, z1, (Math.floor(i / cols) + 0.5) / rows)], [a, b] = [((x1 - x0) / cols) * 0.42, ((z1 - z0) / rows) * 0.36]; m.prism("teak-pale", oval(cx, cz, a * 1.08, b * 1.12, 16, 2.6), y, y + 0.14); m.prism(i % 2 ? "turf" : "deck-green", oval(cx, cz, a, b, 16, 2.6), y, y + 0.17); const [fx, fz] = [cx + a * 0.6, cz + r.range(-0.3, 0.3) * b]; if (m.fine) { m.rod("white", [fx, y, fz], [fx, y + 1.9, fz], 0.03, 3); m.pane("red", [fx, y + 1.9, fz], [fx + 0.6, y + 1.7, fz], [fx, y + 1.45, fz], [fx, y + 1.45, fz]); if (r.chance(0.5)) m.drum("grey", cx, cz, 0.35, y, y + 0.6, 7); } }
  crowd(m, r, 6, x0, x1, y + 0.1, z0, z1, 0.3);
}
/** A standing wave to surf on: a padded slope with a sheet of water racing up it. */
export function surf(m: Mesh, r: Rng, x: number, y: number, z: number, long = 16, wide = 10, way: 1 | -1 = 1) {
  const curve = steps(12).map((t): V3 => [x + way * (t - 0.5) * long, y + 0.8 + (t < 0.35 ? 0.9 * (1 - t / 0.35) ** 2 : 3.6 * ((t - 0.35) / 0.65) ** 2), z]);
  m.sweep((i, k) => (k === 0 ? (i > 9 || i < 1 ? "foam" : i % 3 === 0 ? "water-hot" : "water-deep") : "blue"), curve, [[-wide / 2, 0], [wide / 2, 0], [wide / 2, -0.8], [-wide / 2, -0.8]]);
  for (const s of [-1, 1]) m.sweep("yellow", curve, rect(s * (wide / 2 + 0.35) - 0.4, s * (wide / 2 + 0.35) + 0.4, -0.8, 0.75)); m.box("blue", x - long / 2 - 0.4, x + long / 2 + 0.4, y, y + 0.7, z - wide / 2 - 0.7, z + wide / 2 + 0.7);
  if (m.fine) { const p = curve[7]; m.block("pink", p[0], p[1] + 0.1, p[2] + 0.8, 1.5, 0.08, 0.5, 0.2); person(m, r, p[0], p[1] + 0.18, p[2] + 0.8); for (let i = 0; i < 6; i++) person(m, r, x - way * (long / 2 + 1.6), y, z - 3 + i * 1.2); }
}
/** A tree in a planter, or a palm. */
export function tree(m: Mesh, r: Rng, x: number, y: number, z: number, h = 5, palm = false) {
  m.rod("trunk", [x, y, z], [x + (palm ? h * 0.08 : 0), y + h * (palm ? 0.95 : 0.55), z], palm ? 0.13 : 0.16, 6);
  if (palm) { const [tx, ty] = [x + h * 0.08, y + h * 0.95]; for (let i = 0; i < (m.fine ? 9 : 5); i++) { const q = (i / (m.fine ? 9 : 5)) * TAU + r.range(-0.2, 0.2), l = h * 0.42, [c, s] = [Math.cos(q), Math.sin(q)]; const p = (t: number, w: number): V3 => [tx + c * l * t - s * w, ty + 0.5 * t - 1.7 * t * t, z + s * l * t + c * w]; m.pane(i % 2 ? "leaf" : "leaf-pale", p(0, 0.06), p(0.5, 0.32), p(1, 0), p(0.5, -0.32)); } }
  else for (let i = 0; i < (m.fine ? 4 : 1); i++) { const a = h * r.range(0.2, 0.3) * (m.fine ? 1 : 1.4); m.ball(i % 2 ? "leaf-pale" : "leaf", x + r.range(-0.18, 0.18) * h * (m.fine ? 1 : 0), y + h * r.range(0.6, 0.85), z + r.range(-0.18, 0.18) * h * (m.fine ? 1 : 0), a, 8); }
}
export function bushes(m: Mesh, r: Rng, x0: number, x1: number, y: number, z0: number, z1: number, n: number) { m.box("teak-pale", x0, x1, y, y + 0.45, z0, z1, { top: "leaf" }); for (let i = 0; i < (m.fine ? n : 0); i++) m.ball(r.chance(0.5) ? "leaf" : "leaf-pale", r.range(x0 + 0.4, x1 - 0.4), y + 0.55, r.range(z0 + 0.3, z1 - 0.3), r.range(0.35, 0.8), 7); }
/** A round bar under a roof, with stools and guests. */
export function bar(m: Mesh, r: Rng, x: number, y: number, z: number, rad = 3.4, roof: Mat = "white", counter: Mat = "teak") {
  m.turn(counter, x, z, [[rad * 0.8, y], [rad * 0.8, y + 1.05], [rad * 0.9, y + 1.05], [rad * 0.9, y + 1.15], [rad * 0.62, y + 1.15]], m.fine ? 20 : 10); m.drum("glass-lit", x, z, rad * 0.24, y, y + 2.8, 8); m.turn(roof, x, z, [[0, y + 2.75], [rad * 1.2, y + 2.8], [rad * 1.25, y + 3.05], [0, y + 3.6]], m.fine ? 20 : 10); m.turn("lamp", x, z, [[rad * 1.2, y + 2.78], [rad * 1.12, y + 2.72]], 20);
  if (m.fine) for (let i = 0; i < 14; i++) { const q = (i / 14) * TAU, [a, b] = [x + Math.cos(q) * rad * 1.08, z + Math.sin(q) * rad * 1.08]; m.rod("steel", [a, y, b], [a, y + 0.72, b], 0.05, 4); if (r.chance(0.55)) { m.block(r.pick(CLOTHES), a, y + 0.72, b, 0.28, 0.75, 0.42, -q); m.block("skin", a, y + 1.47, b, 0.2, 0.24, 0.2); } else m.block("teak", a, y + 0.7, b, 0.36, 0.06, 0.36); } for (let i = 0; i < 4; i++) { const q = (i / 4) * TAU + 0.4; m.rod("white", [x + Math.cos(q) * rad * 0.84, y + 1, z + Math.sin(q) * rad * 0.84], [x + Math.cos(q) * rad * 0.84, y + 2.8, z + Math.sin(q) * rad * 0.84], 0.09, 5); }
}
/** A big screen facing along the ship, in its frame, over a stage. The picture is a plain sunset over a sea. */
export function screen(m: Mesh, x: number, y: number, z: number, wide: number, high: number, way: 1 | -1, lift = 3) {
  const [y0, y1] = [y + lift, y + lift + high]; m.box("dark", x - 0.9, x + 0.9, y0 - 0.6, y1 + 0.6, z - wide / 2 - 0.7, z + wide / 2 + 0.7, { under: true }); for (const s of [-1, 1]) m.box("white", x - 0.7, x + 0.7, y, y0 - 0.5, z + s * wide * 0.4 - 0.5, z + s * wide * 0.4 + 0.5);
  const f = x + way * 0.95, q = (mat: Mat, a: number, b: number, c: number, d: number, e = 0) => m.quad(mat, [f + way * e, mix(y0, y1, c), z + (a - 0.5) * wide], [f + way * e, mix(y0, y1, c), z + (b - 0.5) * wide], [f + way * e, mix(y0, y1, d), z + (b - 0.5) * wide], [f + way * e, mix(y0, y1, d), z + (a - 0.5) * wide], [way, 0, 0]);
  q("screen-a", 0, 1, 0, 0.4); q("screen-b", 0, 1, 0.4, 1); if (m.fine) { q("yellow", 0, 1, 0.4, 0.55, 0.06); q("lamp", 0.55, 0.68, 0.42, 0.68, 0.12); q("screen-c", 0, 1, 0, 0.16, 0.06); q("foam", 0.1, 0.5, 0.22, 0.25, 0.12); q("foam", 0.45, 0.9, 0.31, 0.33, 0.12); }
  m.box("white", x + (way > 0 ? 0.9 : -6), x + (way > 0 ? 6 : -0.9), y, y + 0.8, z - wide * 0.42, z + wide * 0.42, { top: "teak" });
}
/** A white ball that covers an aerial, on its stalk. */
export const radome = (m: Mesh, x: number, y: number, z: number, r = 2.2, stalk = 1.6) => { m.turn("white", x, z, [[r * 0.5, y], [r * 0.38, y + stalk]], 10); m.ball("white", x, y + stalk + r * 0.9, z, r, m.fine ? 18 : 8); };
/** The mast over the bridge, with its yards and turning radars. */
export function mast(m: Mesh, x: number, y: number, h = 13, mat: Mat = "white", lean = -0.18) {
  const at = (t: number): number => x + lean * h * t; m.sweep(mat, steps(6).map((t): V3 => [at(t), y + h * t * 0.8, 0]), circle(1, 8, 1.5).map(([a, b]): P2 => [a * 0.9, b]), {}); m.turn(mat, at(0.8), 0, [[0.5, y + h * 0.75], [0.12, y + h]], 8);
  for (const [t, w] of [[0.45, 4.5], [0.7, 3.4]] as const) { m.box(mat, at(t) - 0.3, at(t) + 0.3, y + h * t * 0.8, y + h * t * 0.8 + 0.3, -w, w, { under: true }); for (const s of [-1, 1]) m.rod("white", [at(t), y + h * t * 0.8, s * w * 0.9], [at(t), y + h * t * 0.8 + 2.4, s * w * 0.9], 0.06, 4); }
  for (const [t, dx, w] of [[0.32, 2.4, 2.6], [0.6, 2, 1.9]] as const) { m.box(mat, at(t), at(t) + dx, y + h * t * 0.8, y + h * t * 0.8 + 0.25, -0.6, 0.6, { under: true }); m.drum("grey", at(t) + dx, 0, 0.4, y + h * t * 0.8 + 0.25, y + h * t * 0.8 + 0.9, 8); m.block("white", at(t) + dx, y + h * t * 0.8 + 0.9, 0, 0.35, 0.4, w * 2, 0.5, { under: true }); }
  m.block("red", at(0.8), y + h, 0, 0.3, 0.3, 0.3);
}
/** A glass vault over a plan, in a net of white ribs: half of an egg, longer or shorter. `tiles` paints it in diamonds instead. */
export function dome(m: Mesh, x: number, y: number, z: number, a: number, b: number, h: number, o: { round?: number; up?: number; tiles?: readonly Mat[]; ribs?: boolean; glass?: Mat | ((row: number, i: number) => Mat); cut?: number; square?: number } = {}) {
  const [nr, nu] = [o.round ?? 28, o.up ?? 7], e = 2 / (o.square ?? 2), cut = o.cut ?? 1;
  const at = (i: number, j: number, k = 1): V3 => { const q = (i / nr) * TAU, u = (j / nu) * (Math.PI / 2) * cut, [c, s] = [Math.cos(q), Math.sin(q)], w = Math.cos(u) ** 0.8; return [x + Math.sign(c) * Math.abs(c) ** e * a * w * k, y + Math.sin(u) * h * k, z + Math.sign(s) * Math.abs(s) ** e * b * w * k]; };
  const mid: V3 = [x, y - h * 0.4, z];
  if (o.tiles) { const t = o.tiles; for (let j = 0; j < nu; j++) for (let i = 0; i < nr; i++) { const [p, q, w, v] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], out: V3 = [(p[0] + w[0]) / 2 - x, (p[1] + w[1]) / 2 - mid[1], (p[2] + w[2]) / 2 - z]; if ((i + j) % 2) { m.quad(t[(i + j * 2) % t.length], p, q, w, w, out); m.quad(t[(i * 2 + j + 1) % t.length], p, w, v, v, out); } else { m.quad(t[(i + j) % t.length], p, q, v, v, out); m.quad(t[(i + j * 3 + 1) % t.length], q, w, v, v, out); } } }
  else m.sheet(o.glass ?? "glass-roof", steps(nu, 0, nu).map((j) => steps(nr, 0, nr).map((i) => at(i, j))), mid, true);
  if (o.ribs !== false) { const s = m.fine ? 6 : 3; for (let i = 0; i < nr; i++) m.tube("white", steps(nu, 0, nu - 0.02).map((j) => at(i, j, 1.006)), o.tiles ? 0.09 : 0.17, s); for (let j = 0; j < nu; j++) m.tube("white", steps(nr, 0, nr).map((i) => at(i, j, 1.006)), o.tiles ? 0.09 : 0.15, s); }
}
/** Ribs that arch across the ship, one behind the other, with glass between them. */
export function arches(m: Mesh, x0: number, x1: number, y: number, half: (x: number) => number, high: (x: number) => number, n: number, o: { glass?: Mat | null; mat?: Mat; thick?: number; power?: number } = {}) {
  const e = 2 / (o.power ?? 2.4), k = m.fine ? 18 : 10, line = (x: number, g = 1) => steps(k, 0, Math.PI).map((q): V3 => { const c = Math.cos(q); return [x, y + Math.sin(q) ** e * high(x) * g, Math.sign(c) * Math.abs(c) ** e * half(x) * g]; });
  for (let i = 0; i <= n; i++) m.sweep(o.mat ?? "white", line(mix(x0, x1, i / n), 1.01), rect(-(o.thick ?? 0.35), o.thick ?? 0.35, -0.25, 0.25));
  if (o.glass !== null) m.sheet(o.glass ?? "glass-roof", steps(n, x0, x1).map((x) => line(x)), ([x]) => [x, y - 2, 0]);
}
/** A block of deckhouse with windows round it, and a rail on its roof. */
export function house(m: Mesh, r: Rng, x0: number, x1: number, y: number, half: number, floors: number, o: { h?: number; round?: number; skin?: Mat; roof?: Mat; glass?: Mat; z?: number; rail?: boolean } = {}) {
  const h = o.h ?? 3.1, cz = o.z ?? 0, line = oval((x0 + x1) / 2, cz, (x1 - x0) / 2, half, m.fine ? 40 : 20, o.round ?? 6);
  const ring = (k: number) => line.map(([x, z]): P2 => [(x0 + x1) / 2 + (x - (x0 + x1) / 2) * (1 + k / ((x1 - x0) / 2)), cz + (z - cz) * (1 + k / half)]);
  for (let f = 0; f < floors; f++) { const b = y + f * h; m.prism(o.skin ?? "white", ring(0.05), b, b + 0.8, { open: true, soft: true }); for (let i = 0; i < line.length; i++) { const j = (i + 1) % line.length; m.quad(r.chance(0.25) ? "glass-lit" : (o.glass ?? "glass"), [line[i][0], b + 0.8, line[i][1]], [line[j][0], b + 0.8, line[j][1]], [line[j][0], b + h - 0.7, line[j][1]], [line[i][0], b + h - 0.7, line[i][1]], [line[i][0] + line[j][0] - x0 - x1, 0, line[i][1] + line[j][1] - 2 * cz]); } m.prism(o.skin ?? "white", ring(0.5), b + h - 0.7, b + h, { top: f === floors - 1 ? (o.roof ?? "deck-grey") : (o.skin ?? "white"), under: true, soft: true }); }
  if (o.rail !== false && m.fine) { const t = y + floors * h, e = ring(0.3); for (let i = 0; i < e.length; i++) { const [a, b] = [e[i], e[(i + 1) % e.length]]; m.pane("rail-glass", [a[0], t, a[1]], [b[0], t, b[1]], [b[0], t + 1.1, b[1]], [a[0], t + 1.1, a[1]]); m.rod("white", [a[0], t + 1.12, a[1]], [b[0], t + 1.12, b[1]], 0.05, 3); } }
  return y + floors * h;
}
/** Exhaust pipes, leaning aft. */
export function pipes(m: Mesh, x: number, y: number, z: number, h: number, n: number, o: { mat?: Mat; r?: number; lean?: number; pitch?: number } = {}) { for (let i = 0; i < n; i++) { const a = x + (i - (n - 1) / 2) * (o.pitch ?? 2.1), r = o.r ?? 0.75, k = h * (1 - 0.05 * (i % 3)); m.turn(o.mat ?? "steel", a, z, [[r, y], [r, y + k], [r * 0.8, y + k], [r * 0.75, y + k - 1.2]], m.fine ? 12 : 7, [o.lean ?? -0.25, 0]); m.fan("black", oval(a + (o.lean ?? -0.25) * (k - 0.6), z, r * 0.85, r * 0.85, 10), y + k - 0.3); } }
/** Bandstand, bean bags or a stage: coloured discs of deck. */
export const disc = (m: Mesh, mat: Mat, x: number, y: number, z: number, a: number, b = a, up = 0.05) => m.prism(mat, oval(x, z, a, b, m.fine ? 28 : 14), y, y + up);
/** Strings of lamps between posts. */
export function festoon(m: Mesh, pts: readonly V3[], dip = 1) { if (m.fine) for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = 8, p = (t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t) - 4 * dip * t * (1 - t), mix(a[2], b[2], t)]; m.tube("dark", steps(n).map(p), 0.02, 3); for (let k = 1; k < n; k++) { const q = p(k / n); m.block("lamp", q[0], q[1] - 0.2, q[2], 0.16, 0.2, 0.16); } } }
export { clamp };
/** A funnel's shell of slats over a dark core: a low oval at its foot that draws in as it rises. */
export function louvres(m: Mesh, x0: number, x1: number, y: number, h: number, z: number, half: number, n: number, o: { mat?: Mat; core?: Mat; shift?: number; top?: number; power?: number } = {}) {
  const [cx, a] = [(x0 + x1) / 2, (x1 - x0) / 2], k = m.fine ? n : Math.ceil(n / 2), p = o.power ?? 2;
  for (let i = 0; i < k; i++) { const t = i / k, s = (1 - t ** p) ** (1 / p) * (1 - (o.top ?? 0)) + (o.top ?? 0), line = (g: number) => oval(cx + (o.shift ?? 0) * t, z, a * s * g, half * (0.55 + 0.45 * s) * g, m.fine ? 30 : 14, 2.6), b = y + t * h; m.prism(o.mat ?? "funnel-ink", line(1), b, b + (h / k) * 0.55, { under: true, soft: true }); m.prism(o.core ?? "black", line(0.94), b + (h / k) * 0.55, b + h / k, { open: true, soft: true }); }
}
/** A walkway along both sides over an open deck, on posts, with loungers on it. */
export function gallery(m: Mesh, r: Rng, x0: number, x1: number, y: number, outer: number, inner: number, below: number, o: { floor?: Mat; cloth?: Mat; beds?: boolean; ends?: boolean; rail?: Mat } = {}) {
  m.both(() => {
    const wave = (x: number) => inner - 1.4 * Math.sin(clamp((x - x0) / (x1 - x0)) * Math.PI * 3) ** 2, xs = steps(Math.round((x1 - x0) / 4), x0, x1);
    for (let i = 0; i + 1 < xs.length; i++) { const [a, b] = [xs[i], xs[i + 1]], [p, q] = [wave(a), wave(b)]; m.quad(o.floor ?? "teak", [a, y, p], [b, y, q], [b, y, outer], [a, y, outer], [0, 1, 0]); m.quad("white", [a, y - 0.45, p], [b, y - 0.45, q], [b, y - 0.45, outer], [a, y - 0.45, outer], [0, -1, 0]);
      for (const [u, v, w] of [[p, q, -1], [outer, outer, 1]] as const) { m.quad("white", [a, y - 0.45, u], [b, y - 0.45, v], [b, y + 0.05, v], [a, y + 0.05, u], [0, 0, w]); m.pane(o.rail ?? "rail-glass", [a, y, u], [b, y, v], [b, y + 1.15, v], [a, y + 1.15, u]); m.rod("white", [a, y + 1.17, u], [b, y + 1.17, v], 0.06, 4); }
      if (i % 2) m.rod("white", [a, below, p + 0.5], [a, y - 0.4, p + 0.5], 0.17, 6); }
    m.quad("white", [x0, y - 0.45, wave(x0)], [x0, y, wave(x0)], [x0, y, outer], [x0, y - 0.45, outer], [-1, 0, 0]); m.quad("white", [x1, y - 0.45, wave(x1)], [x1, y, wave(x1)], [x1, y, outer], [x1, y - 0.45, outer], [1, 0, 0]);
    if (o.beds !== false) loungers(m, r, x0 + 1, x1 - 1, y, inner + 0.6, outer - 0.8, "z-", o.cloth ?? "cloth-blue");
  });
}
