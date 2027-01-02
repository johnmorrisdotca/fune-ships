import { cap, join, sides, skin, type Triangle } from "./boat-kit.ts";
import type { MaterialName } from "./materials.ts";
import type { Plate, Vec3 } from "./pieces.ts";

export interface Station {
  x: number;
  bottom: number;
  /** The bottom of a fin below the fair curve of the hull. */
  keel?: number;
  /** Continue the paint bands around a solid transom. */
  paintedEnd?: boolean;
  rim: number;
  port: number;
  starboard: number;
  centre?: number;
  heel?: number;
}

type Band = [width: number, height: number, outside: MaterialName, inside: MaterialName];
type Point = [number, number];

export function section(s: Station, bands: Band[], wall = 0): Vec3[] {
  const side = (sign: number): Vec3[] => {
    const half = (sign < 0 ? s.port : s.starboard) - wall;
    return bands.map(([width, height]) => {
      const z = sign * half * width;
      const y = s.bottom + wall + (s.rim - s.bottom - wall) * height;
      const keel = (s.bottom - (s.keel ?? s.bottom)) * Math.max(0, 1 - height / 0.08);
      return [s.x, y - keel + z * height * (s.heel ?? 0), (s.centre ?? 0) + z];
    });
  };
  return [...side(-1).reverse(), ...side(1)];
}

// Follow the cut across the same diagonal as the mesh, including the transom.
function outline(faces: Triangle[], height: number): Point[] {
  const next = new Map<string, Point>();
  const key = (p: Point) => p.map((v) => v.toFixed(9)).join(",");
  for (const face of faces) {
    let from: Point | undefined, to: Point | undefined;
    for (let i = 0; i < 3; i++) {
      const a = face[i], b = face[(i + 1) % 3];
      if ((a[1] < height) === (b[1] < height)) continue;
      const t = (height - a[1]) / (b[1] - a[1]);
      const p: Point = [a[0] + t * (b[0] - a[0]), a[2] + t * (b[2] - a[2])];
      if (a[1] < height) from = p;
      else to = p;
    }
    if (from && to && key(from) !== key(to)) next.set(key(from), to);
  }
  const start = next.values().next().value as Point;
  const points = [start];
  let point = next.get(key(start));
  while (point && key(point) !== key(start) && points.length < next.size) {
    points.push(point);
    point = next.get(key(point));
  }
  if (!point || key(point) !== key(start) || points.length !== next.size) throw new Error("The waterline must be one closed loop.");
  return points;
}

export function loft(stations: Station[], bands: Band[], water: number, wall: number, rim: MaterialName, deck?: MaterialName) {
  const outer = stations.map((s) => section(s, bands));
  const inner = stations.map((s, i) => {
    const inset = i === 0 ? wall : i === stations.length - 1 ? -wall : 0;
    return section({ ...s, x: s.x + inset }, bands, wall);
  });
  const last = outer[0].length - 1;
  const groups = new Map<MaterialName, Triangle[]>();
  const faces = (material: MaterialName) => {
    const group = groups.get(material) ?? [];
    groups.set(material, group);
    return group;
  };
  const outside: Triangle[] = [];
  for (let i = 1; i < outer.length; i++) {
    const a = outer[i - 1], b = outer[i], c = inner[i - 1], d = inner[i];
    for (let j = 0; j < last; j++) {
      const band = bands[Math.abs(j - (bands.length - 1))];
      const out = faces(band[2]);
      join(out, a[j], b[j], b[j + 1], a[j + 1]);
      outside.push(...out.slice(-2));
      if (!deck) join(faces(band[3]), c[j], c[j + 1], d[j + 1], d[j]);
    }
    if (deck) join(faces(deck), a[0], a[last], b[last], b[0]);
    else {
      join(faces(rim), a[0], c[0], d[0], b[0]);
      join(faces(rim), a[last], b[last], d[last], c[last]);
    }
  }
  for (const end of sides) {
    const i = end < 0 ? 0 : outer.length - 1;
    const a = outer[i], b = inner[i];
    const out: Triangle[] = [];
    if (deck) {
      for (let j = 0; j < bands.length - 1; j++) {
        const strip: Triangle[] = [];
        if (end < 0) join(strip, a[j], a[j + 1], a[last - j - 1], a[last - j]);
        else join(strip, a[j], a[last - j], a[last - j - 1], a[j + 1]);
        if (stations[i].paintedEnd) faces(bands[bands.length - 2 - j][2]).push(...strip);
        out.push(...strip);
      }
    } else cap(out, a, end > 0);
    if (!stations[i].paintedEnd) faces(bands[0][2]).push(...out);
    outside.push(...out);
    if (!deck) {
      cap(faces(bands[0][3]), b, end < 0);
      const top = faces(rim);
      if (end < 0) join(top, a[0], a[last], b[last], b[0]);
      else join(top, b[0], b[last], a[last], a[0]);
    }
  }
  const pieces: Plate[] = [...groups].map(([material, triangles]) => skin(material, triangles));
  return { pieces, stations, outer, inner, outline: outline(outside, water) };
}
