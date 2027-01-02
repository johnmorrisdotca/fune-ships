// The ships that are built from simple pieces, as plain data, for a page that draws or puts them together itself. No three.js. @johnmorrisdotca/uchusen-rockets takes its landing ships from here.
import { boatPieces } from "./model/boats.ts";
import { type Detail, isBoatId } from "./ships.ts";
import { BOOSTER_SHIPS, boosterShip } from "./model/boosterships.ts";
import { LINGHANGZHE, linghangzhe, XINGJI, xingjiGuihang } from "./model/chinaships.ts";
import { COVERED_BARGE, coveredBarge } from "./model/coveredbarge.ts";
import { cruiseShip } from "./model/cruiseship.ts";
import { DRONESHIPS } from "./model/droneship.ts";
import { jacklyn } from "./model/jacklyn.ts";
import { netShip } from "./model/netship.ts";
import { neutronBarge } from "./model/neutronbarge.ts";
import type { Piece } from "./model/pieces.ts";
import { CAPSULE_SHIPS, capsuleShip, twin } from "./model/recoveryship.ts";
import { tianju } from "./model/tianju.ts";
import { titanic } from "./model/titanic.ts";
import { harveyStone } from "./model/towships.ts";

export { CRUISE_SHIPS, CRUISE_TOP, CRUISE_WIDEST, type CruiseShipId, cruiseShip } from "./model/cruiseship.ts";
export { DRONESHIPS, FIRST_DECK, HULL, SHIP_DECK } from "./model/droneship.ts";
export { JACKLYN, jacklyn } from "./model/jacklyn.ts";
export { MATERIALS, type MaterialName, type MaterialSpec } from "./model/materials.ts";
export { type Bucket, type Buckets, boundsOf, meshOf } from "./model/mesh.ts";
export { NET_SHIPS, netShip } from "./model/netship.ts";
export { NEUTRON_BARGE, neutronBarge } from "./model/neutronbarge.ts";
export type { Frame, Lathe, Lines, MovingPart, Piece, Plate, Vec3 } from "./model/pieces.ts";
export { CAPSULE_SHIPS, CAPSULE_TOP, capsuleShip, NEST, TWINS, twin } from "./model/recoveryship.ts";
export { TIANJU, tianju } from "./model/tianju.ts";
export { TITANIC_SIZE, TITANIC_TOP, TITANIC_WIDEST, titanic } from "./model/titanic.ts";
export { HARVEY_STONE, harveyStone } from "./model/towships.ts";
export { BOOSTER_SHIPS, boosterShip, COVERED_BARGE, coveredBarge, LINGHANGZHE, linghangzhe, XINGJI, xingjiGuihang };

/** Every ship that is built from pieces. The three sisters of the Icon class are the simple models here; `./liners` has Icon and Star in detail. */
const PIECES = {
  ...DRONESHIPS,
  jacklyn,
  roi: neutronBarge,
  linghangzhe,
  "xingji-guihang": xingjiGuihang,
  tianju,
  bob: () => twin(1),
  doug: () => twin(-1),
  shannon: () => capsuleShip(CAPSULE_SHIPS.shannon),
  megan: () => capsuleShip(CAPSULE_SHIPS.megan),
  "ms-tree": () => netShip("ms-tree"),
  "ms-chief": () => netShip("ms-chief"),
  "youll-thank-me-later": coveredBarge,
  "liberty-star": () => boosterShip("laid"),
  "freedom-star": () => boosterShip("raised"),
  "harvey-stone": harveyStone,
  "icon-of-the-seas": () => cruiseShip("icon-of-the-seas"),
  "star-of-the-seas": () => cruiseShip("star-of-the-seas"),
  "legend-of-the-seas": () => cruiseShip("legend-of-the-seas"),
  titanic,
  ...boatPieces,
} as const satisfies Readonly<Record<string, (detail?: Detail) => Piece[]>>;
/**
 * The id of a ship that is built from pieces.
 *
 * @example
 * ```ts
 * import { type PieceShipId, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const id: PieceShipId = "ocisly";
 * console.log(piecesOf(id).length);
 * ```
 */
export type PieceShipId = keyof typeof PIECES;
/**
 * The ids of the ships that are built from pieces.
 *
 * @example
 * ```ts
 * import { PIECE_SHIP_IDS } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * console.log(PIECE_SHIP_IDS.length); // 29
 * ```
 */
export const PIECE_SHIP_IDS = Object.keys(PIECES) as PieceShipId[];

/**
 * One ship as pieces: metres, the keel at y = 0, the bow towards +x and starboard towards +z.
 *
 * @param id - the ship's id
 * @param detail - for the small boats, near or far
 * @returns the pieces
 * @example
 * ```ts
 * import { meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const triangles = [...meshOf(piecesOf("bob")).values()].reduce((sum, { i }) => sum + i.length / 3, 0);
 * console.log(triangles);
 * ```
 */
export const piecesOf = (id: PieceShipId, detail: Detail = "near"): Piece[] => isBoatId(id) ? boatPieces[id](detail) : PIECES[id]();
