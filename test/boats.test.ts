import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { modelOf } from "../scripts/models.ts";
import { overlaps } from "../scripts/overlap.ts";
import { modelIo, packModel, trianglesOf } from "../scripts/pack-models.ts";
import { isBoatId, SHIP_IDS, shipOf, waterlineOf, waterOf } from "../src/index.ts";
import { hulls } from "../src/model/boats.ts";
import { boundsOf, type MATERIALS, meshOf, type PieceShipId, piecesOf, type Vec3 } from "../src/pieces.ts";

const boats = SHIP_IDS.filter(isBoatId);
const key = (point: number[]) => point.map((n) => n.toFixed(8)).join(",");

test.each(boats)("%s has a closed, outward-facing hull and a waterline on its skin", (id) => {
  const { pieces, outer } = hulls[id]();
  const { height, outline } = waterlineOf(id);
  expect(height).toBe(waterOf(id).height);
  const edges = new Map<string, number[]>();
  const cut = new Set<string>();
  for (const { facets } of pieces) for (const face of facets ?? []) {
    const crossing: string[] = [];
    for (let j = 0; j < 3; j++) {
      const a = face[j], b = face[(j + 1) % 3];
      const pair = [key(a), key(b)];
      const edge = [...pair].sort().join("/");
      const directions = edges.get(edge) ?? [];
      directions.push(pair[0] < pair[1] ? 1 : -1);
      edges.set(edge, directions);
      if ((a[1] < height) !== (b[1] < height)) {
        const t = (height - a[1]) / (b[1] - a[1]);
        crossing.push(key([a[0] + t * (b[0] - a[0]), a[2] + t * (b[2] - a[2])]));
      }
    }
    if (crossing.length) cut.add(crossing.sort().join("/"));
  }
  expect([...edges.values()].filter((pair) => pair.length !== 2 || pair[0] + pair[1] !== 0)).toEqual([]);
  expect(new Set(outline.map(key)).size).toBe(outline.length);
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    expect(cut.has([key(a), key(b)].sort().join("/"))).toBe(true);
  }
  const middle = outer[Math.floor(outer.length / 2)];
  expect(middle[0][2]).toBeLessThan(0);
  expect(middle[middle.length - 1][2]).toBeGreaterThan(0);
  expect(boundsOf(meshOf(pieces)).min[1]).toBe(0);
});

test.each(boats)("%s has two clean models with the same pivots", async (id) => {
  const io = await modelIo();
  const pivots = new Map<string, Vec3>();
  for (const detail of ["near", "far"] as const) {
    const pieces = piecesOf(id, detail);
    const buckets = meshOf(pieces);
    expect(overlaps({ buckets }, 0.0001, true)).toEqual([]);
    expect(boundsOf(buckets).min[1]).toBe(0);
    const limit = detail === "near" ? 40000 : 6000;
    expect([...buckets.values()].reduce((n, b) => n + b.i.length / 3, 0)).toBeLessThanOrEqual(limit);
    const bytes = await modelOf(id, detail);
    expect(await modelOf(id, detail)).toEqual(bytes);
    const doc = await io.readBinary(await packModel(bytes));
    expect(trianglesOf(doc).length).toBeLessThanOrEqual(limit);
    const parts = new Map<string, Vec3>();
    for (const piece of pieces) if (piece.kind !== "lines" && piece.part) {
      const { name, pivot } = piece.part;
      parts.set(name, pivot);
      if (detail === "near") pivots.set(name, pivot);
    }
    expect(parts).toEqual(pivots);
    for (const [name, pivot] of parts) {
      const node = doc.getRoot().listNodes().find((n) => n.getName() === name);
      expect(key(node?.getWorldTranslation() ?? [])).toEqual(key(pivot));
      expect(node?.listChildren()[0].getMesh()).toBeTruthy();
    }
  }
});

test("the gondola has an asymmetric hull, a separate oar and tintable cushions", () => {
  const { outer, inner, stations } = hulls.gondola();
  const middle = outer[24], floor = inner[24];
  const centre = stations[24].centre ?? 0;
  expect(centre - middle[0][2] - (middle[13][2] - centre)).toBeCloseTo(0.24);
  expect(floor[6][1]).toBeGreaterThan(middle[6][1]);
  expect(middle[0][1]).toBeLessThan(middle[13][1]);
  const parts = piecesOf("gondola");
  expect(parts.some((p) => p.kind !== "lines" && p.part?.name === "oar")).toBe(true);
  expect(meshOf(parts).has("boat-cloth")).toBe(true);
});

test("the sampan has its own paint and a scull, with the lake boat for comparison only", () => {
  const pieces = piecesOf("sampan");
  expect(meshOf(pieces).has("sampan-paint")).toBe(true);
  expect(pieces.some((p) => p.kind !== "lines" && p.part?.name === "scull")).toBe(true);
  expect(Object.values(shipOf("sampan").sizes).every(({ value }) => value === null)).toBe(true);
});

test("the tea boat is an original design with three furnished tables", () => {
  expect(shipOf("tea-boat").note).toContain("original design");
  expect(Object.values(shipOf("tea-boat").sizes).every(({ value }) => value === null)).toBe(true);
  for (const detail of ["near", "far"] as const) {
    const cups = piecesOf("tea-boat", detail).filter((p) => p.kind === "lathe" && p.material === "ivory");
    expect(cups).toHaveLength(6);
    expect(meshOf(piecesOf("tea-boat", detail)).has("paper-light")).toBe(true);
  }
});

test("the electric workboat uses its sourced draught and a steerable outboard", () => {
  const { sizes } = shipOf("electric-workboat");
  expect(waterOf("electric-workboat")).toEqual({ height: 0.39, judged: false });
  const { stations } = hulls["electric-workboat"]();
  expect(stations[stations.length - 1].x - stations[0].x).toBe(sizes["Hull length"].value);
  expect(stations[10].port + stations[10].starboard).toBe(sizes["Hull width"].value);
  const motor = piecesOf("electric-workboat").filter((p) => p.kind !== "lines" && p.part?.name === "motor");
  const { min, max } = boundsOf(meshOf(motor));
  expect(min[1]).toBeLessThan(0.39);
  expect(max[1]).toBeGreaterThan(0.39);
});

test("the yacht keeps a fair hull over its keel, with a recessed cockpit and its own steering gear", () => {
  const { stations, outer } = hulls["sailing-yacht"]();
  const mid = stations.findIndex(({ x }) => x === 0);
  const stripe = (i: number) => outer[i][2][1];
  expect(stripe(mid)).toBeCloseTo(stripe(mid - 1), 2);
  expect(stripe(mid)).toBeCloseTo(stripe(mid + 1), 2);
  expect(stations[mid].bottom).toBeGreaterThan(1);
  expect(stations[mid].keel).toBe(0);
  for (const detail of ["near", "far"] as const) {
    const parts = piecesOf("sailing-yacht", detail);
    for (const name of ["helm", "rudder"]) expect(parts.some((p) => p.kind !== "lines" && p.part?.name === name)).toBe(true);
    const buckets = meshOf(parts);
    for (const material of ["port-light", "starboard-light", "stern-light", "cabin-light", "sail-white", "sail-seam"]) {
      expect(buckets.has(material as keyof typeof MATERIALS)).toBe(true);
    }
  }
});

test("the original ferry has its own rudder, propeller and hinged doors", () => {
  expect(shipOf("harbour-ferry").note).toContain("original design");
  const parts = piecesOf("harbour-ferry");
  for (const name of ["propeller", "rudder", "port-door", "starboard-door", "helm"]) {
    expect(parts.some((p) => p.kind !== "lines" && p.part?.name === name)).toBe(true);
  }
  expect(Object.values(shipOf("harbour-ferry").sizes).every(({ value }) => value === null)).toBe(true);
});

const baseline = JSON.parse(readFileSync(new URL("ships-before.json", import.meta.url), "utf8"));
const hash = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");

test("the original ships keep their triangles and their model files", async () => {
  for (const [id, expected] of Object.entries(baseline.pieces)) {
    expect(hash(JSON.stringify([...meshOf(piecesOf(id as PieceShipId))])), id).toBe(expected);
  }
  for (const [file, expected] of Object.entries(baseline.assets)) {
    const [id, detail] = file.split(" ");
    expect(hash(await modelOf(id as typeof SHIP_IDS[number], detail as "near" | "far")), file).toBe(expected);
  }
}, 120000);
