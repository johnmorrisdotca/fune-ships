// The solids that the ships are built from: boxes, spans, pipes, drums and rings. Plain numbers in metres, and no randomness except a seeded generator, so the same ship always gives the same pieces. Pure: no three.js.
import type { MaterialName } from "./materials.ts";
import type { Lathe, Piece, Plate, Vec3 } from "./pieces.ts";

/** A small seeded generator (mulberry32): the same seed always gives the same run of numbers. */
export interface Rng {
  next: () => number;
  range: (a: number, b: number) => number;
  int: (a: number, b: number) => number;
  pick: <T>(list: readonly T[]) => T;
  chance: (p: number) => boolean;
}

export function rng(seed: number): Rng {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, range: (a, b) => a + (b - a) * next(), int: (a, b) => a + Math.floor(next() * (b - a + 1)), pick: (list) => list[Math.floor(next() * list.length)], chance: (p) => next() < p };
}

/** `drawn`: it is part of the line drawings as well as the 3D view. Small detail is left out of the drawings, so a drawing stays light. */
const only = (drawn: boolean): Pick<Plate, "only"> => (drawn ? {} : { only: "mesh" });

/** An axis-aligned box: centre `c`, sizes `s` along x, y and z. */
const AXES = { u: [1, 0, 0] as Vec3, v: [0, 1, 0] as Vec3, w: [0, 0, 1] as Vec3 };
const outlines = new Map<string, readonly (readonly [number, number])[]>();
/** The outline of a box's face, shared by every box of the same size. */
function rectangle(sx: number, sy: number): readonly (readonly [number, number])[] {
  const key = `${sx}/${sy}`;
  let outline = outlines.get(key);
  if (!outline) {
    outline = [[-sx / 2, -sy / 2], [sx / 2, -sy / 2], [sx / 2, sy / 2], [-sx / 2, sy / 2]];
    outlines.set(key, outline);
  }
  return outline;
}

export function box(material: MaterialName, c: Vec3, s: Vec3, drawn = false): Plate {
  return { kind: "plate", material, frame: { o: c, ...AXES }, outline: rectangle(s[0], s[1]), thickness: s[2], plain: true, ...only(drawn) };
}

/** A box between x, y and z limits. */
export const span = (material: MaterialName, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, drawn = false): Plate => box(material, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], drawn);

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** A round pipe, as a prism of `sides` flats, from a to b. */
export function pipe(material: MaterialName, a: Vec3, b: Vec3, r: number, sides = 8, drawn = false): Plate {
  const w = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const seed: Vec3 = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = norm(cross(seed, w));
  const v = cross(w, u);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  // round up close, a few flats at a distance
  // a piece the drawings carry keeps eight flats, so a drawing stays light; the 3D-only pipes are the round ones
  const n = drawn ? Math.min(sides, 8) : Math.max(sides, 14);
  const outline: [number, number][] = [];
  for (let i = 0; i < n; i++) outline.push([r * Math.cos((i / n) * 2 * Math.PI + Math.PI / n), r * Math.sin((i / n) * 2 * Math.PI + Math.PI / n)]);
  return { kind: "plate", material, frame: { o: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], u, v, w }, outline, thickness: length, plain: true, ...only(drawn) };
}

/** A flat polygon in the x and z plane, stood from y0 to y1: a shield plate, a deck, a hull ring. */
export function slab(material: MaterialName, outline: readonly (readonly [number, number])[], y0: number, y1: number, at: readonly [number, number] = [0, 0], drawn = false): Plate {
  return { kind: "plate", material, frame: { o: [at[0], (y0 + y1) / 2, at[1]], u: [1, 0, 0], v: [0, 0, 1], w: [0, 1, 0] }, outline, thickness: y1 - y0, plain: true, ...only(drawn) };
}

type Extra = Partial<Omit<Lathe, "kind" | "material" | "profile">>;

/** A solid cylinder standing on the y axis at `at`, from y0 to y1, with flat ends. */
export const cyl = (material: MaterialName, at: readonly [number, number], r: number, y0: number, y1: number, segs = 20, extra: Extra = {}): Lathe => ({ kind: "lathe", material, at, segs, only: "mesh", profile: [[0.001, y0], [r, y0], [r, y1], [0.001, y1]], ...extra });

/** A ring of rectangular section: from radius r0 to r1, from y0 to y1, round `at`. The whole of a hatch rim, a bearing, a coil. */
export const ring = (material: MaterialName, at: readonly [number, number], r0: number, r1: number, y0: number, y1: number, segs = 36, extra: Extra = {}): Lathe => ({ kind: "lathe", material, at, segs, only: "mesh", profile: [[r0, y0], [r1, y0], [r1, y1], [r0, y1], [r0, y0]], ...extra });

/** A body of revolution through (radius, y) points, going up the outside. */
export const revolve = (material: MaterialName, at: readonly [number, number], profile: readonly (readonly [number, number])[], segs = 28, extra: Extra = {}): Lathe => ({ kind: "lathe", material, at, segs, only: "mesh", profile, ...extra });

/** Pieces moved by (dx, dy, dz): for building a thing once and standing it in several places. Lathe arcs and leans are kept as they are. */
export function shifted(pieces: readonly Piece[], dx: number, dy: number, dz: number): Piece[] {
  const at = (p: Vec3): Vec3 => [p[0] + dx, p[1] + dy, p[2] + dz];
  return pieces.map((piece): Piece => {
    if (piece.kind === "plate") return { ...piece, frame: { ...piece.frame, o: at(piece.frame.o) } };
    if (piece.kind === "lines") return { ...piece, paths: piece.paths.map((path) => path.map(at)) };
    const [a, b] = piece.at ?? [0, 0];
    const { arc } = piece;
    return { ...piece, at: [a + dx, b + dz], profile: piece.profile.map(([r, y]) => [r, y + dy] as const), ...(arc ? { arc: (y: number) => arc(y - dy) } : {}), ...(piece.welds ? { welds: piece.welds.map((y) => y + dy) } : {}), ...(piece.rings ? { rings: piece.rings.map((y) => y + dy) } : {}) };
  });
}

/** A round pipe along a polyline, its corners turned through rounded bends (a ball joint hides the seam of each elbow) so it never has a sharp corner. */
export function roundedRun(points: readonly Vec3[], r: number, material: MaterialName, drawn = false): Piece[] {
  const out: Piece[] = [];
  const bend = r * 2.4;
  const cut = (p: Vec3, q: Vec3, d: number): Vec3 => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1;
    const t = Math.min(d / l, 0.45);
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  };
  let from = points[0];
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (i === points.length - 1) {
      out.push(pipe(material, from, p, r, 14, drawn));
      break;
    }
    const before = cut(p, from, bend);
    const after = cut(p, points[i + 1], bend);
    out.push(pipe(material, from, before, r, 14, drawn), pipe(material, before, [(before[0] + p[0] + after[0]) / 3, (before[1] + p[1] + after[1]) / 3, (before[2] + p[2] + after[2]) / 3], r, 14), pipe(material, [(before[0] + p[0] + after[0]) / 3, (before[1] + p[1] + after[1]) / 3, (before[2] + p[2] + after[2]) / 3], after, r, 14));
    out.push(revolve(material, [p[0], p[2]], Array.from({ length: 9 }, (_, k) => [r * 1.08 * Math.sin((k / 8) * Math.PI), p[1] - r * 1.08 * Math.cos((k / 8) * Math.PI)] as const), 12));
    from = after;
  }
  return out;
}
