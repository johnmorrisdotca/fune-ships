// The ships built from simple pieces: each as long as its source says, on its own keel, and the same each time.
import { expect, test } from "vitest";
import { BOATS, DECKS, FUNNELS, half, lift, PORTHOLES, shell, unlift } from "../src/model/titanicplan.ts";
import { boundsOf, CRUISE_SHIPS, MATERIALS, type MaterialName, meshOf, PIECE_SHIP_IDS, piecesOf, TITANIC_SIZE, TITANIC_TOP, TITANIC_WIDEST } from "../src/pieces.ts";
import { shipOf } from "../src/ships.ts";

test.each(PIECE_SHIP_IDS)("%s is as long as its source says and stands on its keel", (id) => {
  const buckets = meshOf(piecesOf(id));
  const { min, max } = boundsOf(buckets);
  const { "Hull length": length, "Hull width": width } = shipOf(id).sizes;
  // gear may stand out over an end, and a deck over a side
  expect(max[0] - min[0]).toBeGreaterThan((length.value ?? 0) * 0.985);
  if (length.value !== null) expect(max[0] - min[0]).toBeLessThan((length.value ?? 0) * 1.2);
  expect(max[2] - min[2]).toBeGreaterThan((width.value ?? 0) * 0.985);
  expect(Math.abs(min[1])).toBeLessThan(0.1);
  for (const [material, { p, n, i }] of buckets) {
    expect(MATERIALS[material], material).toBeDefined();
    expect(p.every(Number.isFinite) && n.every(Number.isFinite), material).toBe(true);
    expect(p.length).toBe(n.length);
    expect(i.every((corner) => corner >= 0 && corner < p.length / 3), material).toBe(true);
  }
  expect(JSON.stringify(piecesOf(id))).toBe(JSON.stringify(piecesOf(id)));
});

test("a box has twelve triangles that all face out, and what only a drawing shows is left out", () => {
  const box = { kind: "plate", material: "white" as MaterialName, frame: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1], w: [0, 1, 0] }, outline: [[-1, -1], [1, -1], [1, 1], [-1, 1]], thickness: 2 } as const;
  const [[, { p, n, i }]] = meshOf([box as never, { ...box, material: "dark", only: "drawing" } as never, { kind: "lines", weight: "weld", paths: [] }]);
  expect(i.length).toBe(36);
  for (let k = 0; k < p.length; k += 3) expect(p[k] * n[k] + p[k + 1] * n[k + 1] + p[k + 2] * n[k + 2]).toBeCloseTo(1);
});

test("the three sisters have the sizes that the facts have", () => {
  for (const [id, { length, beam, draught }] of Object.entries(CRUISE_SHIPS)) {
    const { sizes } = shipOf(id as keyof typeof CRUISE_SHIPS);
    expect([sizes["Hull length"].value, sizes["Hull width"].value, sizes.Draught.value]).toEqual([length, beam, draught]);
  }
});

test("the Titanic has the sizes that the facts have, and the light model fills them", () => {
  const { sizes } = shipOf("titanic");
  expect([sizes["Hull length"].value, sizes["Hull width"].value, sizes.Draught.value]).toEqual([TITANIC_SIZE.length, TITANIC_SIZE.beam, TITANIC_SIZE.draught]);
  const { min, max } = boundsOf(meshOf(piecesOf("titanic")));
  expect(Math.abs(max[0] - min[0] - TITANIC_SIZE.length)).toBeLessThan(1);
  expect(Math.abs(max[2] - min[2] - TITANIC_WIDEST)).toBeLessThan(0.1);
  expect(Math.abs(max[1] - TITANIC_TOP)).toBeLessThan(0.3);
});

test("the Titanic's hull is as wide as the ship at the load line and comes to a point at both ends", () => {
  expect(Math.abs(half(0, TITANIC_SIZE.draught) * 2 - TITANIC_SIZE.beam)).toBeLessThan(0.15);
  for (const y of [2, 8, 14, 20]) for (const u of [0, 1]) expect(shell(u, y)[1]).toBeLessThan(0.6);
});

test("four funnels, eight boats a side, and every porthole on the hull", () => {
  expect([FUNNELS.length, BOATS.length]).toEqual([4, 8]);
  expect(DECKS.boat).toBeGreaterThan(DECKS.shelter);
  for (const [y, xs] of PORTHOLES)
    for (const x of xs) {
      expect(half(x, unlift(x, y)), `${x}, ${y}`).toBeGreaterThan(0.5);
      // the sheer brings a porthole back to the height the profile has it at
      if (y >= 15) expect(unlift(x, y)).toBe(y);
      else expect(unlift(x, y) + lift(x, unlift(x, y)) - y - lift(x, 15)).toBeLessThan(1e-6);
    }
});
