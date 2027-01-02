import type { MaterialName } from "./materials.ts";
import type { Lathe, MovingPart, Piece, Plate, Vec3 } from "./pieces.ts";

export type Triangle = [Vec3, Vec3, Vec3];
export const sides = [-1, 1] as const;

export function skin(material: MaterialName, facets: Triangle[]): Plate {
  return {
    kind: "plate", material, facets, thickness: 0,
    frame: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], w: [0, 0, 1] },
    outline: [],
  };
}

export function join(faces: Triangle[], a: Vec3, b: Vec3, c: Vec3, d: Vec3) {
  faces.push([a, b, c], [a, c, d]);
}

export function cap(faces: Triangle[], ring: Vec3[], reverse: boolean) {
  for (let i = 1; i < ring.length - 1; i++) {
    faces.push(reverse ? [ring[0], ring[i + 1], ring[i]] : [ring[0], ring[i], ring[i + 1]]);
  }
}

// Convex sections in order around the axis, with both ends closed.
export function sweep(material: MaterialName, rings: Vec3[][]): Plate {
  const faces: Triangle[] = [];
  cap(faces, rings[0], false);
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1], b = rings[i];
    for (let j = 0; j < a.length; j++) {
      const k = (j + 1) % a.length;
      join(faces, a[j], b[j], b[k], a[k]);
    }
  }
  cap(faces, rings[rings.length - 1], true);
  return skin(material, faces);
}

export function box(material: MaterialName, [x, y, z]: Vec3, [length, height, width]: Vec3): Plate {
  return {
    kind: "plate", material, thickness: height,
    frame: { o: [x, y, z], u: [1, 0, 0], v: [0, 0, 1], w: [0, 1, 0] },
    outline: [[-length / 2, -width / 2], [length / 2, -width / 2], [length / 2, width / 2], [-length / 2, width / 2]],
  };
}

export function round(material: MaterialName, [x, y, z]: Vec3, radius: number, height: number, segs = 10): Lathe {
  const low = y - height / 2, high = y + height / 2;
  return { kind: "lathe", material, at: [x, z], segs, profile: [[0, low], [radius, low], [radius, high], [0, high]] };
}

export function moving(name: string, pivot: Vec3, pieces: (Plate | Lathe)[], parent?: string): Piece[] {
  const part: MovingPart = { name, pivot, parent };
  return pieces.map((piece) => ({ ...piece, part }));
}
