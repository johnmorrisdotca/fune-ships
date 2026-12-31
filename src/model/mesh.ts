// What a ship's pieces become: triangles, one list for each material. Pure: no three.js.
import type { MaterialName } from "./materials.ts";
import { type Lathe, type Piece, type Plate, pointOf, type Vec3 } from "./pieces.ts";

/**
 * The triangles of one material: points and normals as x, y, z, and the corners of each triangle.
 *
 * @example
 * ```ts
 * import { type Bucket, meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const parts: Bucket[] = [...meshOf(piecesOf("bob")).values()];
 * console.log(parts[0].i.length / 3); // triangles of the first material
 * ```
 */
export interface Bucket {
  p: number[];
  n: number[];
  i: number[];
}
/**
 * The triangles of a ship, by the name of their material.
 *
 * @example
 * ```ts
 * import { boundsOf, type Buckets, meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const ship: Buckets = meshOf(piecesOf("bob"));
 * console.log(boundsOf(ship).max);
 * ```
 */
export type Buckets<Name extends string = string> = ReadonlyMap<Name, Bucket>;

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const minus = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unit = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const SMOOTH = Math.cos((40 * Math.PI) / 180);

/** A lathe's triangles. A band has corners of its own where the profile turns sharply and shares their shading where it runs smoothly. */
function lathe(out: Bucket, { profile, segs, arc, at = [0, 0], lean = [0, 0] }: Lathe): void {
  const spans = profile.map(([, y]) => (arc ? arc(y)[1] - arc(y)[0] : 2 * Math.PI));
  const count = Math.max(2, Math.ceil((segs * Math.max(...spans)) / (2 * Math.PI)));
  const slope = (i: number): readonly [number, number] => {
    const [[r0, y0], [r1, y1]] = [profile[i], profile[i + 1]];
    const l = Math.hypot(r1 - r0, y1 - y0) || 1;
    return [(y1 - y0) / l, -(r1 - r0) / l];
  };
  for (let band = 0; band + 1 < profile.length; band++) {
    const here = slope(band);
    const blended = (other: number): readonly [number, number] => {
      if (other < 0 || other + 1 >= profile.length) return here;
      const next = slope(other);
      if (here[0] * next[0] + here[1] * next[1] < SMOOTH) return here;
      const l = Math.hypot(here[0] + next[0], here[1] + next[1]) || 1;
      return [(here[0] + next[0]) / l, (here[1] + next[1]) / l];
    };
    const base = out.p.length / 3;
    for (const [station, normal] of [[band, blended(band - 1)], [band + 1, blended(band + 1)]] as const) {
      const [r, y] = profile[station];
      const [from, to] = arc ? arc(y) : [0, 2 * Math.PI];
      for (let j = 0; j <= count; j++) {
        const a = from + ((to - from) * j) / count;
        out.p.push(at[0] + r * Math.sin(a) + lean[0] * y, y, at[1] + r * Math.cos(a) + lean[1] * y);
        out.n.push(normal[0] * Math.sin(a), normal[1], normal[0] * Math.cos(a));
      }
    }
    for (let j = 0; j < count; j++) {
      const [a, b, c, d] = [base + j, base + j + 1, base + count + 1 + j, base + count + 2 + j];
      out.i.push(a, b, d, a, d, c);
    }
  }
}

/** A flat face through some corners that go round it, turned towards `normal`. */
function fan(out: Bucket, corners: readonly Vec3[], normal: Vec3): void {
  const base = out.p.length / 3;
  // the turn of the whole face, so that a sliver at its first corner can't decide it
  const turn: Vec3 = [0, 0, 0];
  for (const [i, corner] of corners.entries()) {
    out.p.push(...corner);
    out.n.push(...normal);
    const part = cross(minus(corner, corners[0]), minus(corners[(i + 1) % corners.length], corners[0]));
    for (let k = 0; k < 3; k++) turn[k] += part[k];
  }
  const front = dot(turn, normal) >= 0;
  for (let i = 1; i + 1 < corners.length; i++) out.i.push(base, base + (front ? i : i + 1), base + (front ? i + 1 : i));
}

function plate(of: (material: MaterialName) => Bucket, { material, top, frame, outline, thickness, sheet, facets }: Plate): void {
  const out = of(material);
  if (facets) {
    for (const three of facets) {
      const [a, b, c] = three.map((point) => pointOf(frame, ...point));
      fan(out, [a, b, c], unit(cross(minus(b, a), minus(c, a))));
    }
    return;
  }
  const half = thickness / 2;
  const { u, v, w } = frame;
  fan(of(top ?? material), outline.map(([a, b]) => pointOf(frame, a, b, half)), w);
  if (sheet) return;
  fan(out, outline.map(([a, b]) => pointOf(frame, a, b, -half)), [-w[0], -w[1], -w[2]]);
  // which way round the outline goes decides which side of an edge is outside
  const area = outline.reduce((sum, [a, b], i) => sum + a * outline[(i + 1) % outline.length][1] - outline[(i + 1) % outline.length][0] * b, 0);
  const sign = area > 0 ? 1 : -1;
  for (const [i, [a, b]] of outline.entries()) {
    const [c, d] = outline[(i + 1) % outline.length];
    const [along, up] = [(d - b) * sign, (a - c) * sign];
    fan(out, [pointOf(frame, a, b, -half), pointOf(frame, c, d, -half), pointOf(frame, c, d, half), pointOf(frame, a, b, half)], unit([u[0] * along + v[0] * up, u[1] * along + v[1] * up, u[2] * along + v[2] * up]));
  }
}

/**
 * The triangles of some pieces, by material. What only a drawing shows is left out.
 *
 * @param pieces - the pieces of a ship
 * @returns the triangles of each material, by its name
 * @example
 * ```ts
 * import { meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * for (const [material, { i }] of meshOf(piecesOf("bob"))) console.log(material, i.length / 3);
 * ```
 */
export function meshOf(pieces: readonly Piece[]): Map<MaterialName, Bucket> {
  const buckets = new Map<MaterialName, Bucket>();
  const of = (material: MaterialName): Bucket => {
    let bucket = buckets.get(material);
    if (!bucket) {
      bucket = { p: [], n: [], i: [] };
      buckets.set(material, bucket);
    }
    return bucket;
  };
  for (const piece of pieces) {
    if (piece.only === "drawing" || piece.kind === "lines") continue;
    if (piece.kind === "lathe") lathe(of(piece.material), piece);
    else plate(of, piece);
  }
  return buckets;
}

/**
 * The box that some triangles fill.
 *
 * @param buckets - the triangles, by material
 * @returns the box's lowest and highest corner
 * @example
 * ```ts
 * import { boundsOf, meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const { min, max } = boundsOf(meshOf(piecesOf("titanic")));
 * console.log(max[0] - min[0]); // its length in metres
 * ```
 */
export function boundsOf(buckets: Buckets): { min: Vec3; max: Vec3 } {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const { p } of buckets.values())
    for (let i = 0; i < p.length; i++) {
      min[i % 3] = Math.min(min[i % 3], p[i]);
      max[i % 3] = Math.max(max[i % 3], p[i]);
    }
  return { min, max };
}
