// Writes triangles as a .glb: one primitive for each material, its points in 16 bits and its normals in 8, with the points that neighbours share kept once.
import type { Buckets } from "../src/model/mesh.ts";

export interface Look {
  color: string;
  metal: number;
  rough: number;
  glow?: number;
  glowColor?: string;
  opacity?: number;
}

const linear = (hex: string) => [1, 3, 5].map((i) => Number(((Number.parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2).toFixed(4)));
const same = (list: readonly number[]) => list.map((v) => v + 0);

/** Points and normals as whole numbers, each once, and the triangles between them. */
function weld(p: readonly number[], n: readonly number[], i: readonly number[], mid: readonly number[], half: number) {
  const seen = new Map<string, number>();
  const points: number[] = [];
  const normals: number[] = [];
  const map: number[] = [];
  for (let k = 0; k < p.length; k += 3) {
    const at = same([0, 1, 2].map((a) => Math.round(((p[k + a] - mid[a]) / half) * 32767)));
    const to = same([0, 1, 2].map((a) => Math.round(n[k + a] * 127)));
    const key = `${at}|${to}`;
    let found = seen.get(key);
    if (found === undefined) {
      found = seen.size;
      seen.set(key, found);
      points.push(...at, 0);
      normals.push(...to, 0);
    }
    map.push(found);
  }
  const corners: number[] = [];
  for (let k = 0; k < i.length; k += 3) {
    const [a, b, c] = [map[i[k]], map[i[k + 1]], map[i[k + 2]]];
    if (a !== b && b !== c && c !== a) corners.push(a, b, c);
  }
  return { points, normals, corners };
}

export function toGlb<Name extends string>(buckets: Buckets<Name>, looks: Readonly<Record<Name, Look>>, name: string, parts: readonly { name: string; pivot: number[]; parent?: string; buckets: Buckets<Name> }[] = []): Uint8Array {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  const groups = [{ name, pivot: [0, 0, 0], buckets, parent: undefined }, ...parts];
  for (const group of groups) for (const { p } of group.buckets.values())
    for (const [k, v] of p.entries()) {
      if (!Number.isFinite(v)) throw new Error(`${name}: a point is not a number`);
      lo[k % 3] = Math.min(lo[k % 3], v);
      hi[k % 3] = Math.max(hi[k % 3], v);
    }
  const mid = lo.map((v, i) => (v + hi[i]) / 2);
  const half = Math.max(...lo.map((v, i) => (hi[i] - v) / 2)) * 1.0001;
  const chunks: Uint8Array[] = [];
  const [views, accessors, materials, meshes, nodes]: object[][] = [[], [], [], [], []];
  const materialIds = new Map<Name, number>();
  let size = 0;
  const put = (data: Uint8Array, target: number, stride?: number): number => {
    const pad = (4 - (size % 4)) % 4;
    if (pad) chunks.push(new Uint8Array(pad));
    size += pad;
    views.push({ buffer: 0, byteOffset: size, byteLength: data.byteLength, target, ...(stride ? { byteStride: stride } : {}) });
    chunks.push(data);
    size += data.byteLength;
    return views.length - 1;
  };
  const bytes = (array: Int16Array | Int8Array | Uint16Array | Uint32Array) => new Uint8Array(array.buffer as ArrayBuffer);
  const roots: number[] = [];
  const pivots = new Map<string, { pivot: number[]; children: number[] }>();
  for (const group of groups) {
    const primitives: object[] = [];
    for (const [material, { p, n, i }] of group.buckets) {
      const { points, normals, corners } = weld(p, n, i, mid, half);
      if (!corners.length) continue;
      const count = points.length / 4;
      const min = [32767, 32767, 32767];
      const max = [-32767, -32767, -32767];
      for (const [k, v] of points.entries())
        if (k % 4 < 3) {
          min[k % 4] = Math.min(min[k % 4], v);
          max[k % 4] = Math.max(max[k % 4], v);
        }
      const wide = count > 65535;
      accessors.push(
        { bufferView: put(bytes(new Int16Array(points)), 34962, 8), componentType: 5122, normalized: true, count, type: "VEC3", min, max },
        { bufferView: put(bytes(new Int8Array(normals)), 34962, 4), componentType: 5120, normalized: true, count, type: "VEC3" },
        { bufferView: put(bytes(wide ? new Uint32Array(corners) : new Uint16Array(corners)), 34963), componentType: wide ? 5125 : 5123, count: corners.length, type: "SCALAR" },
      );
      const { color, metal, rough, glow, glowColor = color, opacity }: Look = looks[material];
      if (!materialIds.has(material)) {
        materialIds.set(material, materials.length);
        materials.push({
          name: material,
          pbrMetallicRoughness: { baseColorFactor: [...linear(color), opacity ?? 1], metallicFactor: metal, roughnessFactor: rough },
          ...(opacity ? { alphaMode: "BLEND" } : {}),
          ...(glow ? { emissiveFactor: linear(glowColor).map((v) => Number((v * 0.12).toFixed(4))), extras: { glow, glowColor } } : {}),
      });
      }
      primitives.push({ attributes: { POSITION: accessors.length - 3, NORMAL: accessors.length - 2 }, indices: accessors.length - 1, material: materialIds.get(material) });
      }
    meshes.push({ name: group.name, primitives });
    const scale = [half, half, half];
    if (group === groups[0]) {
      roots.push(nodes.length);
      nodes.push({ name, mesh: 0, translation: mid, scale });
    } else {
      const parent = group.parent ? pivots.get(group.parent) : undefined;
      if (group.parent && !parent) throw Error(`Missing parent ${group.parent} for ${group.name}`);
      (parent?.children ?? roots).push(nodes.length);
      const children = [nodes.length + 1];
      pivots.set(group.name, { pivot: group.pivot, children });
      const translation = group.pivot.map((v, i) => v - (parent?.pivot[i] ?? 0));
      nodes.push({ name: group.name, translation, children });
      nodes.push({ mesh: meshes.length - 1, translation: mid.map((v, i) => v - group.pivot[i]), scale });
    }
  }
  const asset = { version: "2.0", generator: "fune-ships", extras: { title: name, author: "John Morris", license: "MIT", source: "https://github.com/johnmorrisdotca/fune-ships" } };
  const json = new TextEncoder().encode(JSON.stringify({ asset, extensionsUsed: ["KHR_mesh_quantization"], extensionsRequired: ["KHR_mesh_quantization"], scene: 0, scenes: [{ nodes: roots }], nodes, meshes, materials, accessors, bufferViews: views, buffers: [{ byteLength: size }] }));
  const [jsonPad, binPad] = [json.length, size].map((length) => (4 - (length % 4)) % 4);
  const total = 28 + json.length + jsonPad + size + binPad;
  const out = new Uint8Array(total).fill(0x20);
  const view = new DataView(out.buffer);
  const word = (at: number, value: number) => view.setUint32(at, value, true);
  word(0, 0x46546c67);
  word(4, 2);
  word(8, total);
  word(12, json.length + jsonPad);
  word(16, 0x4e4f534a);
  out.set(json, 20);
  let at = 20 + json.length + jsonPad;
  word(at, size + binPad);
  word(at + 4, 0x004e4942);
  at += 8;
  out.fill(0, at);
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.length;
  }
  return out;
}
