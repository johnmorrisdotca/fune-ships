// The catalogue: every ship is there once, with facts that name their sources, and nothing is given a figure that no source gives.
import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { JUDGED_WATER } from "../src/data/water.ts";
import { CREDITS, fileOf, hasFar, isBoatId, isShipId, SHIP_IDS, SHIPS, SOURCES, shipOf, shipsOf, waterOf } from "../src/index.ts";
import { LINER_IDS } from "../src/liners.ts";
import { PIECE_SHIP_IDS } from "../src/pieces.ts";

test("every ship is in the list once, in its order", () => {
  expect(SHIPS.map(({ id }) => id)).toEqual([...SHIP_IDS]);
  expect(new Set(SHIP_IDS).size).toBe(38);
  expect(["cruise", "liner", "ferry", "boat", "landing", "recovery"].map((kind) => shipsOf(kind as "cruise").length)).toEqual([12, 1, 2, 4, 9, 10]);
});

test("a ship is found by its id, and a wrong id says which there are", () => {
  expect(shipOf("titanic").name).toBe("RMS Titanic");
  expect([isShipId("gabriella"), isShipId("toString")]).toEqual([true, false]);
  expect(() => shipOf("ark" as "titanic")).toThrow(/no ship "ark".*titanic/);
});

test.each(SHIPS.map((ship) => [ship.id, ship] as const))("%s has a line in both languages, and a source for every figure", (_, ship) => {
  expect(ship.about[0]).toMatch(/^[ -~]+\.$/);
  expect(ship.about[1]).toMatch(/[ぁ-んァ-ヶ一-龠].*。$/);
  if (ship.nameJa) expect(ship.nameJa).toMatch(/[ァ-ヶ一-龠]/);
  for (const [name, figure] of Object.entries({ first: ship.first, ...ship.sizes, ...ship.more })) {
    expect(figure.value === null, name).toBe(figure.source === null);
    if (figure.source) expect(SOURCES[figure.source], name).toBeDefined();
    else expect(figure.note, name).toBeTruthy();
    for (const other of figure.others ?? []) expect(SOURCES[other.source], name).toBeDefined();
  }
  if (!isBoatId(ship.id)) expect(ship.sizes["Hull length"].value).toBeGreaterThan(40);
});

test("every source is used, and is a page on the web", () => {
  const used = new Set(SHIPS.flatMap((ship) => [ship.first, ...Object.values(ship.sizes), ...Object.values(ship.more)]).flatMap(({ source, others }) => [source, ...(others ?? []).map((other) => other.source)]));
  expect(Object.keys(SOURCES).filter((id) => !used.has(id as keyof typeof SOURCES))).toEqual([]);
  for (const { url } of Object.values(SOURCES)) expect(url).toMatch(/^https?:\/\//);
});

test("every ship floats: at its sourced draught, or at a height marked as judged", () => {
  for (const id of SHIP_IDS) {
    const { height, judged } = waterOf(id);
    expect(height, id).toBeGreaterThan(isBoatId(id) ? 0 : 1.5);
    expect(height, id).toBeLessThan(11);
    expect(judged, id).toBe(id in JUDGED_WATER);
  }
  expect(waterOf("titanic")).toEqual({ height: 10.54, judged: false });
});

test("the detailed ships and the five boats have light models, and every ship is built from one thing", () => {
  expect(SHIP_IDS.filter(hasFar)).toEqual([...SHIP_IDS.filter((id) => (LINER_IDS as readonly string[]).includes(id)), "titanic", ...SHIP_IDS.filter(isBoatId)]);
  expect([fileOf("titanic"), fileOf("titanic", "far"), fileOf("bob", "far")]).toEqual(["titanic.glb", "titanic.far.glb", "bob.glb"]);
  expect(SHIP_IDS.filter((id) => ![...LINER_IDS, ...PIECE_SHIP_IDS].includes(id as "titanic"))).toEqual(["gabriella"]);
});

test("every model that came from somebody else has its credit", () => {
  expect(readdirSync("models")).toEqual(CREDITS.map(({ ship }) => `${ship}.glb`));
  for (const credit of CREDITS) for (const text of Object.values(credit)) expect(text).toBeTruthy();
});

test("every ship has its note and what it is made from in Japanese too", () => {
  for (const { id, noteJa, drawnFromJa } of SHIPS) for (const text of [noteJa, drawnFromJa]) expect(text, id).toMatch(/[ぁ-ん].*。$/);
});
