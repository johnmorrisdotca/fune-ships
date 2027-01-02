// The catalogue: every ship with its facts, and the files that hold its models.
import { BOATS } from "./data/boats.ts";
import { GABRIELLA } from "./data/gabriella.ts";
import { ICON_CLASS } from "./data/icon.ts";
import { DRAWN_FROM_JA, NOTES_JA } from "./data/japanese.ts";
import { LANDING } from "./data/landing.ts";
import { LINERS } from "./data/liners.ts";
import { RECOVERY } from "./data/recovery.ts";
import { TITANIC } from "./data/titanic.ts";
import type { ShipFacts, ShipKind } from "./data/types.ts";
import { JUDGED_WATER } from "./data/water.ts";

/**
 * Every ship's id, in the order that the catalogue has them.
 *
 * @example
 * ```ts
 * import { SHIP_IDS } from "@johnmorrisdotca/fune-ships";
 *
 * console.log(SHIP_IDS.length); // 39
 * ```
 */
export const SHIP_IDS = [
  "icon-of-the-seas", "star-of-the-seas", "legend-of-the-seas", "utopia-of-the-seas", "msc-world-america", "msc-euribia", "carnival-jubilee", "carnival-panorama", "norwegian-encore", "norwegian-aqua", "star-princess", "discovery-princess",
  "titanic", "gabriella",
  "ocisly", "jrti", "asog", "jrti-2015", "jacklyn", "roi", "linghangzhe", "xingji-guihang", "tianju",
  "bob", "doug", "shannon", "megan", "ms-tree", "ms-chief", "youll-thank-me-later", "liberty-star", "freedom-star", "harvey-stone",
  "gondola", "sampan", "tea-boat", "electric-workboat", "harbour-ferry", "sailing-yacht",
] as const;
/**
 * The id of a ship.
 *
 * @example
 * ```ts
 * import { type ShipId, shipOf } from "@johnmorrisdotca/fune-ships";
 *
 * const id: ShipId = "titanic";
 * console.log(shipOf(id).name);
 * ```
 */
export type ShipId = (typeof SHIP_IDS)[number];
/**
 * The boats with a waterline outline and two levels of detail.
 *
 * @example
 * ```ts
 * import { type BoatId, waterlineOf } from "@johnmorrisdotca/fune-ships";
 *
 * const id: BoatId = "sampan";
 * console.log(waterlineOf(id).height);
 * ```
 */
export type BoatId = (typeof BOATS)[number]["id"];

/**
 * Whether this ship has a waterline outline.
 *
 * @param id - the ship's id
 * @returns true for the five small boats and the harbour ferry
 * @example
 * ```ts
 * import { isBoatId, SHIP_IDS } from "@johnmorrisdotca/fune-ships";
 *
 * console.log(SHIP_IDS.filter(isBoatId));
 * ```
 */
export const isBoatId = (id: ShipId): id is BoatId => BOATS.some((boat) => boat.id === id);

/**
 * One ship of the catalogue: its facts, with its own id.
 *
 * @example
 * ```ts
 * import { type Ship, SHIPS } from "@johnmorrisdotca/fune-ships";
 *
 * const ferry: Ship | undefined = SHIPS.find(({ kind }) => kind === "ferry");
 * console.log(ferry?.name, ferry?.noteJa);
 * ```
 */
export interface Ship extends ShipFacts {
  id: ShipId;
  /** `note` in Japanese. */
  noteJa: string;
  /** `drawnFrom` in Japanese. */
  drawnFromJa: string;
}

/**
 * Every ship, in the order of `SHIP_IDS`.
 *
 * @example
 * ```ts
 * import { SHIPS } from "@johnmorrisdotca/fune-ships";
 *
 * for (const { name, sizes } of SHIPS) console.log(name, sizes["Hull length"].value);
 * ```
 */
export const SHIPS = [...ICON_CLASS, ...LINERS, ...TITANIC, ...GABRIELLA, ...LANDING, ...RECOVERY, ...BOATS].map((ship) => ({ ...ship, noteJa: NOTES_JA[ship.id], drawnFromJa: DRAWN_FROM_JA[ship.id] })) as readonly Ship[];
const BY_ID: ReadonlyMap<string, Ship> = new Map(SHIPS.map((ship) => [ship.id, ship]));

/**
 * Whether a text is the id of a ship.
 *
 * @param id - the text to look at
 * @returns true when the catalogue has a ship with this id
 * @example
 * ```ts
 * import { isShipId, shipOf } from "@johnmorrisdotca/fune-ships";
 *
 * const asked = "titanic";
 * if (isShipId(asked)) console.log(shipOf(asked).name); // RMS Titanic
 * ```
 */
export const isShipId = (id: string): id is ShipId => BY_ID.has(id);

/**
 * One ship and what is known of it.
 *
 * @param id - the ship's id
 * @returns the ship; an id that is not in the catalogue throws an error that lists them all
 * @example
 * ```ts
 * import { shipOf } from "@johnmorrisdotca/fune-ships";
 *
 * const { value, source } = shipOf("titanic").sizes["Hull length"];
 * console.log(value, source); // 269.06 and the source's id
 * ```
 */
export function shipOf(id: ShipId): Ship {
  const ship = BY_ID.get(id);
  if (!ship) throw new Error(`There is no ship "${id}". The ships are: ${SHIP_IDS.join(", ")}.`);
  return ship;
}

/**
 * The ships of one kind.
 *
 * @param kind - the kind to pick
 * @returns the ships of that kind, in the order of the catalogue
 * @example
 * ```ts
 * import { shipsOf } from "@johnmorrisdotca/fune-ships";
 *
 * console.log(shipsOf("landing").map(({ name }) => name));
 * ```
 */
export const shipsOf = (kind: ShipKind): Ship[] => SHIPS.filter((ship) => ship.kind === kind);

/**
 * Metres from the keel to the water. `judged` is true when no source gives the draught, so it is only for putting the ship into a scene.
 *
 * @param id - the ship's id
 * @returns the height of the water over the keel, and whether it is judged by eye
 * @example
 * ```ts
 * import { waterOf } from "@johnmorrisdotca/fune-ships";
 *
 * console.log(waterOf("titanic")); // { height: 10.54, judged: false }
 * ```
 */
export function waterOf(id: ShipId): { height: number; judged: boolean } {
  const drawn = shipOf(id).sizes.Draught?.value;
  return typeof drawn === "number" ? { height: drawn, judged: false } : { height: JUDGED_WATER[id], judged: true };
}

/**
 * How much a model has: `near`, everything, to look at from close by; `far`, a light model for a ship in the distance.
 *
 * @example
 * ```ts
 * import { type Detail, fileOf } from "@johnmorrisdotca/fune-ships";
 *
 * const detail: Detail = "far";
 * console.log(fileOf("titanic", detail)); // titanic.far.glb
 * ```
 */
export type Detail = "near" | "far";
/**
 * Whether a ship has a light model of its own. The others are light already and have one model for both.
 *
 * @param id - the ship's id
 * @returns true when there is a `far` model
 * @example
 * ```ts
 * import { hasFar } from "@johnmorrisdotca/fune-ships";
 *
 * console.log(hasFar("titanic"), hasFar("bob")); // true false
 * ```
 */
export const hasFar = (id: ShipId): boolean => isBoatId(id) || shipOf(id).kind === "liner" || (shipOf(id).kind === "cruise" && id !== "legend-of-the-seas");
/**
 * The name of a model's file in the package's `assets`.
 *
 * @param id - the ship's id
 * @param detail - `near` when left out
 * @returns the file's name, without a folder
 * @example
 * ```ts
 * import { fileOf } from "@johnmorrisdotca/fune-ships";
 *
 * console.log(fileOf("star-of-the-seas")); // star-of-the-seas.glb
 * ```
 */
export const fileOf = (id: ShipId, detail: Detail = "near"): string => `${shipOf(id).id}${detail === "far" && hasFar(id) ? ".far" : ""}.glb`;
