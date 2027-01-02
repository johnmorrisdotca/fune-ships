import { type BoatId, waterOf } from "../ships.ts";
import { workboat, workboatHull } from "./electric-workboat.ts";
import { gondola, gondolaHull } from "./gondola.ts";
import { ferry, ferryHull } from "./harbour-ferry.ts";
import { sampan, sampanHull } from "./sampan.ts";
import { yacht, yachtHull } from "./yacht.ts";
import { teaBoat, teaBoatHull } from "./tea-boat.ts";

export const boatPieces = { gondola, sampan, "tea-boat": teaBoat, "electric-workboat": workboat, "harbour-ferry": ferry, "sailing-yacht": yacht };
export const hulls = { gondola: gondolaHull, sampan: sampanHull, "tea-boat": teaBoatHull, "electric-workboat": workboatHull, "harbour-ferry": ferryHull, "sailing-yacht": yachtHull };

/**
 * The hull's closed outline at the water, in metres. Each pair is [x, z] in the ship's own space.
 * The last edge runs back to the first point. Both levels of detail use the same outline.
 *
 * @param id - the boat's id
 * @returns the height above the keel, whether it is judged by eye, and the outline at that height
 * @example
 * ```ts
 * import { waterlineOf } from "@johnmorrisdotca/fune-ships";
 *
 * const { height, outline } = waterlineOf("gondola");
 * console.log(height, outline.length);
 * ```
 */
export function waterlineOf(id: BoatId) {
  return { ...waterOf(id), outline: hulls[id]().outline };
}
