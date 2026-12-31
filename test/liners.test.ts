// The detailed liners: their sizes against the facts, their weight, and the parts that a scene can leave out.
import { expect, test } from "vitest";
import { toGlb } from "../scripts/glb.ts";
import { hullShape } from "../src/liners/body.ts";
import { HUNG_POOL, LINER_IDS, LINER_MATERIALS, liner, type Mesh } from "../src/liners.ts";
import { shipOf, waterOf } from "../src/ships.ts";

/** How far a model reaches along one axis, of the points to `keep`. */
function reach(mesh: Mesh, axis: number, keep: (x: number, y: number) => boolean = () => true): number {
  let [lo, hi] = [Infinity, -Infinity];
  for (const { p } of mesh.buckets.values())
    for (let i = 0; i < p.length; i += 3)
      if (keep(p[i], p[i + 1])) {
        lo = Math.min(lo, p[i + axis]);
        hi = Math.max(hi, p[i + axis]);
      }
  return hi - lo;
}

test.each(LINER_IDS)("%s", (id) => {
  const { sizes } = shipOf(id);
  const [length, width] = [sizes["Hull length"].value ?? 0, sizes["Hull width"].value ?? 0];
  const [fine, coarse] = [liner(id), liner(id, "coarse")];
  for (const mesh of [fine, coarse]) expect(Math.abs(reach(mesh, 0) - length)).toBeLessThan(length * 0.01);
  const low = waterOf(id).height + 1.5;
  expect(Math.abs(reach(fine, 2, (x, y) => y > 4 && y < low && Math.abs(x) < 60) - width)).toBeLessThan(0.6);
  const small = toGlb(coarse.buckets, LINER_MATERIALS, id);
  expect(small.length).toBeLessThanOrEqual(600 * 1024);
  expect(toGlb(fine.buckets, LINER_MATERIALS, id).length).toBeLessThan(8e6);
  expect(Buffer.compare(toGlb(liner(id, "coarse").buckets, LINER_MATERIALS, id), small)).toBe(0);
  for (const { p } of fine.buckets.values()) expect(p.every((v, i) => i % 3 !== 1 || v > -0.5)).toBe(true);
});

test("a hull closes at its stem", () => {
  const shape = hullShape({ length: 300, beam: 40, draught: 8, top: () => 28, rake: 20, entry: [60, 90], paint: "white" });
  expect(shape.wide(shape.stem(20), 20)).toBeLessThan(0.01);
  expect(shape.wide(0, 20)).toBeCloseTo(20);
});

test("a part can be left out", () => {
  const { x0, x1, half, foot, water } = HUNG_POOL;
  const inside = (mesh: Mesh) => {
    const p = mesh.buckets.get("water")?.p ?? [];
    return p.filter((x, i) => i % 3 === 0 && x > x0 && x < x1 + 0.1 && p[i + 1] > foot && p[i + 1] < water + 0.1 && Math.abs(p[i + 2]) <= half).length;
  };
  expect(inside(liner("star-of-the-seas"))).toBeGreaterThan(0);
  expect(inside(liner("star-of-the-seas", "fine", ["hung-pool"]))).toBe(0);
});

test("people can be left out, and their places kept", () => {
  const [all, less] = [liner("star-of-the-seas"), liner("star-of-the-seas", "fine", ["people"])];
  expect(all.people).toEqual([]);
  expect(less.people.length).toBeGreaterThan(150);
  expect(less.people.every(({ y, z }) => Math.abs(z) < 34 && y > 20)).toBe(true);
  expect(less.triangles).toBeLessThan(all.triangles);
});
