// The catalogue: every ship with its facts, and the files that hold its models.
import { GABRIELLA } from "./data/gabriella.ts";
import { ICON_CLASS } from "./data/icon.ts";
import { LANDING } from "./data/landing.ts";
import { LINERS } from "./data/liners.ts";
import { RECOVERY } from "./data/recovery.ts";
import { TITANIC } from "./data/titanic.ts";
import type { ShipFacts, ShipKind } from "./data/types.ts";
import { JUDGED_WATER } from "./data/water.ts";

/** Every ship's id, in the order that the catalogue has them. */
export const SHIP_IDS = [
  "icon-of-the-seas", "star-of-the-seas", "legend-of-the-seas", "utopia-of-the-seas", "msc-world-america", "msc-euribia", "carnival-jubilee", "carnival-panorama", "norwegian-encore", "norwegian-aqua", "star-princess", "discovery-princess",
  "titanic", "gabriella",
  "ocisly", "jrti", "asog", "jrti-2015", "jacklyn", "roi", "linghangzhe", "xingji-guihang", "tianju",
  "bob", "doug", "shannon", "megan", "ms-tree", "ms-chief", "youll-thank-me-later", "liberty-star", "freedom-star", "harvey-stone",
] as const;
export type ShipId = (typeof SHIP_IDS)[number];
export interface Ship extends ShipFacts {
  id: ShipId;
}

/** Every ship, in the order of `SHIP_IDS`. */
export const SHIPS = [...ICON_CLASS, ...LINERS, ...TITANIC, ...GABRIELLA, ...LANDING, ...RECOVERY] as readonly Ship[];
const BY_ID: ReadonlyMap<string, Ship> = new Map(SHIPS.map((ship) => [ship.id, ship]));

/** Whether a text is the id of a ship. */
export const isShipId = (id: string): id is ShipId => BY_ID.has(id);

/** One ship and what is known of it. */
export function shipOf(id: ShipId): Ship {
  const ship = BY_ID.get(id);
  if (!ship) throw new Error(`There is no ship "${id}". The ships are: ${SHIP_IDS.join(", ")}.`);
  return ship;
}

/** The ships of one kind. */
export const shipsOf = (kind: ShipKind): Ship[] => SHIPS.filter((ship) => ship.kind === kind);

/** Metres from the keel to the water. `judged` is true when no source gives the draught, so it is only for putting the ship into a scene. */
export function waterOf(id: ShipId): { height: number; judged: boolean } {
  const drawn = shipOf(id).sizes.Draught?.value;
  return typeof drawn === "number" ? { height: drawn, judged: false } : { height: JUDGED_WATER[id], judged: true };
}

/** near: all there is, to look at from close by. far: a light model for a ship in the distance. */
export type Detail = "near" | "far";
/** The ships with a light model of their own. The others are light already and have one model for both. */
export const hasFar = (id: ShipId): boolean => shipOf(id).kind === "liner" || (shipOf(id).kind === "cruise" && id !== "legend-of-the-seas");
/** The name of a model's file in the package's `assets`. */
export const fileOf = (id: ShipId, detail: Detail = "near"): string => `${shipOf(id).id}${detail === "far" && hasFar(id) ? ".far" : ""}.glb`;
