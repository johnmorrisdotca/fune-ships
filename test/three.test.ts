// Ships as three.js gets them, read from the same bytes that the package holds.

import { Box3, Mesh, MeshStandardMaterial, Raycaster, Scene, Vector3 } from "three";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { seaFor } from "../demo/stage.ts";
import { modelOf } from "../scripts/models.ts";
import { packModel } from "../scripts/pack-models.ts";
import { type Detail, isBoatId, SHIP_IDS, type ShipId, shipOf, waterOf } from "../src/index.ts";
import { assetUrl, loadShip, setAssetBase } from "../src/three.ts";

const asked: string[] = [];
beforeEach(() => {
  asked.length = 0;
  // the loader reads through fetch, and tells of its progress with a browser's event
  vi.stubGlobal("ProgressEvent", class {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("fetch", async (request: Request | string) => {
    const url = typeof request === "string" ? request : request.url;
    asked.push(url);
    const [, id, far] = /([\w-]+?)(\.far)?\.glb$/.exec(url) ?? [];
    return new Response((await packModel(await modelOf(id as ShipId, far ? "far" : ("near" as Detail)))) as Uint8Array<ArrayBuffer>);
  });
});
afterEach(() => vi.unstubAllGlobals());

const materials = (root: { traverse: (each: (one: object) => void) => void }) => {
  const all: MeshStandardMaterial[] = [];
  root.traverse((one) => {
    if ((one as Mesh).isMesh) all.push((one as Mesh).material as MeshStandardMaterial);
  });
  return all;
};

setAssetBase("https://example.com/ships");
test.each(SHIP_IDS)("%s comes in at its sourced length, with its bow ahead and its keel at 0", async (id) => {
  const ship = await loadShip(id, { detail: "far" });
  const size = ship.bounds.getSize(new Vector3());
  const length = shipOf(id).sizes["Hull length"].value ?? 0;
  expect(size.x).toBeGreaterThan(length * 0.985);
  if (length) expect(size.x).toBeLessThan(length * 1.2);
  expect(Math.abs(ship.bounds.min.y)).toBeLessThan(0.5);
  expect(ship.water).toBe(waterOf(id).height);
  expect(new Box3().setFromObject(ship.root)).toEqual(ship.bounds);
  ship.dispose();
});

test.each(SHIP_IDS.filter(isBoatId))("%s has water alongside it and none at the centre", (id) => {
  const sea = new Mesh(seaFor(id), new MeshStandardMaterial());
  const hits = (z: number) => new Raycaster(new Vector3(0, 2, z), new Vector3(0, -1, 0)).intersectObject(sea).length;
  expect(hits(0)).toBe(0);
  expect(hits(4)).toBeGreaterThan(0);
  expect(hits(-4)).toBeGreaterThan(0);
  sea.geometry.dispose();
  sea.material.dispose();
});

test.each([["gondola", "oar", "boat-cloth"], ["sampan", "scull", "sampan-paint"]] as const)("%s exposes a pivot and a colour to the scene", async (id, name, tint) => {
  const ship = await loadShip(id, { detail: "far" });
  const part = ship.root.getObjectByName(name);
  expect(part?.children.length).toBeGreaterThan(0);
  expect(materials(ship.root).find((m) => m.name === tint)?.color).toBeDefined();
  ship.dispose();
});

test("the lights go on and off, glass keeps no depth, and painted lines lie over their paint", async () => {
  const ship = await loadShip("titanic", { lights: true });
  const all = materials(ship.root);
  const window = all.find(({ name }) => name === "window");
  const lit = window?.emissiveIntensity ?? 0;
  ship.setLights(false);
  expect(window?.emissiveIntensity).toBeLessThan(lit / 5);
  expect(all.every(({ polygonOffset }) => polygonOffset)).toBe(true);
  const liner = await loadShip("star-of-the-seas", { detail: "far", shadows: false });
  const glass = materials(liner.root).filter(({ transparent }) => transparent);
  expect(glass.length).toBeGreaterThan(0);
  expect(glass.every(({ depthWrite }) => !depthWrite)).toBe(true);
});

test("dispose takes the ship out and frees what it held", async () => {
  const scene = new Scene();
  const ship = await loadShip("bob");
  scene.add(ship.root);
  const freed = vi.fn();
  for (const material of materials(ship.root)) material.addEventListener("dispose", freed);
  ship.dispose();
  expect(scene.children).toEqual([]);
  expect(freed).toHaveBeenCalledTimes(materials(ship.root).length);
});

test("a model comes from the folder that was named, or from an address of its own", async () => {
  await loadShip("shannon");
  await loadShip("shannon", { url: "https://cdn.example.com/a1b2/shannon.glb" });
  expect(asked).toEqual(["https://example.com/ships/shannon.glb", "https://cdn.example.com/a1b2/shannon.glb"]);
  setAssetBase("/x/");
  expect(assetUrl("titanic", "far")).toBe("/x/titanic.far.glb");
});
