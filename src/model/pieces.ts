// The shapes a ship is made of, in metres. A ship is plain data, so one description gives one mesh and one drawing that can never disagree. Pure: no three.js. The shapes are those of
// @johnmorrisdotca/uchusen-rockets, where these ships were first drawn, so that package can take them as they are. Angles are radians round the Y axis from +Z towards +X.
import type { MaterialName } from "./materials.ts";

/**
 * A point or a direction: x, y and z, in metres.
 *
 * @example
 * ```ts
 * import { boundsOf, meshOf, piecesOf, type Vec3 } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const top: Vec3 = boundsOf(meshOf(piecesOf("bob"))).max;
 * console.log(top[1]); // the height of the mast over the keel
 * ```
 */
export type Vec3 = [number, number, number];

/**
 * A point and three directions.
 *
 * @example
 * ```ts
 * import type { Frame } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const deck: Frame = { o: [0, 8, 0], u: [1, 0, 0], v: [0, 0, 1], w: [0, 1, 0] };
 * console.log(deck.o);
 * ```
 */
export interface Frame {
  o: Vec3;
  u: Vec3;
  v: Vec3;
  w: Vec3;
}

/**
 * A moving part's name and its pivot in the ship's coordinates.
 *
 * @example
 * ```ts
 * import { type MovingPart, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * for (const piece of piecesOf("gondola")) {
 *   if (piece.kind !== "lines" && piece.part) {
 *     const part: MovingPart = piece.part;
 *     console.log(part.name, part.pivot);
 *     break;
 *   }
 * }
 * ```
 */
export interface MovingPart {
  name: string;
  pivot: Vec3;
  /** The enclosing moving part, when this pivot travels with it. */
  parent?: string;
}

/**
 * A body of revolution: `profile` is [radius, y] points going up the outside.
 *
 * @example
 * ```ts
 * import { type Lathe, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const round = piecesOf("bob").filter((piece): piece is Lathe => piece.kind === "lathe");
 * console.log(round.length);
 * ```
 */
export interface Lathe {
  kind: "lathe";
  part?: MovingPart;
  material: MaterialName;
  profile: readonly (readonly [number, number])[];
  at?: readonly [number, number];
  /** Its axis leans: this far along x and z for each metre up. */
  lean?: readonly [number, number];
  segs: number;
  /** The part of the circle it covers at a height, as [from, to] radians; left out: all of it. */
  arc?: (y: number) => readonly [number, number];
  /** Heights with a ring of weld line, in a drawing. */
  welds?: readonly number[];
  /** Heights with a ring of feature line, in a drawing. */
  rings?: readonly number[];
  /** Only the 3D view shows it, or only a drawing. */
  only?: "mesh" | "drawing";
  /** Part of the main body: a drawing draws these first and treats them as the depth others compare with. */
  body?: boolean;
  /** Its outline is drawn in a drawing. */
  outline?: boolean;
}

/**
 * A flat outline with a thickness, in a frame: `outline` is [u, v] points, going round; it stands from -thickness/2 to +thickness/2 along w. Convex.
 *
 * @example
 * ```ts
 * import { piecesOf, type Plate } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const flat = piecesOf("bob").filter((piece): piece is Plate => piece.kind === "plate");
 * console.log(flat.length);
 * ```
 */
export interface Plate {
  kind: "plate";
  part?: MovingPart;
  material: MaterialName;
  /** The material of the +w face, when it differs. */
  top?: MaterialName;
  frame: Frame;
  outline: readonly (readonly [number, number])[];
  thickness: number;
  /** Lines on its +w and -w faces in a drawing, as [u, v] pairs. */
  ribs?: readonly (readonly [readonly [number, number], readonly [number, number]])[];
  only?: "mesh" | "drawing";
  /** No feature lines of its own. */
  plain?: boolean;
  /** Only its +w face, with no back and no edge walls. */
  sheet?: boolean;
  /** Loose flat triangles in the frame's [u, v, w] coordinates, wound counter-clockwise seen from the front: a hull's skin. The outline only bounds them. */
  facets?: readonly (readonly [Vec3, Vec3, Vec3])[];
}

/**
 * Lines only, for a drawing.
 *
 * @example
 * ```ts
 * import { type Lines, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const drawn = piecesOf("bob").filter((piece): piece is Lines => piece.kind === "lines");
 * console.log(drawn.length);
 * ```
 */
export interface Lines {
  kind: "lines";
  weight: "feature" | "weld";
  paths: readonly (readonly Vec3[])[];
  only?: "mesh" | "drawing";
}

/**
 * One piece of a ship: a round body, a flat plate, or lines that only a drawing shows.
 *
 * @example
 * ```ts
 * import { type Piece, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const pieces: Piece[] = piecesOf("titanic");
 * console.log(pieces.length);
 * ```
 */
export type Piece = Lathe | Plate | Lines;

export const pointOf = (f: Frame, a: number, b: number, c = 0): Vec3 => [f.o[0] + f.u[0] * a + f.v[0] * b + f.w[0] * c, f.o[1] + f.u[1] * a + f.v[1] * b + f.w[1] * c, f.o[2] + f.u[2] * a + f.v[2] * b + f.w[2] * c];

/** A long thin box from a to b, its width along `side`. */
export function strut(material: MaterialName, a: Vec3, b: Vec3, width: number, depth: number, extra: Partial<Plate> = {}): Plate {
  const along: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const length = Math.hypot(...along) || 1;
  const u: Vec3 = [along[0] / length, along[1] / length, along[2] / length];
  // any direction across it, keeping the same one for the same struts
  const seed: Vec3 = Math.abs(u[1]) > 0.9 ? [Math.hypot(a[0], a[2]) > 1e-6 ? a[0] : 1, 0, a[2]] : [0, 1, 0];
  const raw: Vec3 = [u[1] * seed[2] - u[2] * seed[1], u[2] * seed[0] - u[0] * seed[2], u[0] * seed[1] - u[1] * seed[0]];
  const l = Math.hypot(...raw) || 1;
  const v: Vec3 = [raw[0] / l, raw[1] / l, raw[2] / l];
  const w: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  return { kind: "plate", material, frame: { o: a, u, v, w }, outline: [[0, -width / 2], [length, -width / 2], [length, width / 2], [0, width / 2]], thickness: depth, plain: true, ...extra };
}
