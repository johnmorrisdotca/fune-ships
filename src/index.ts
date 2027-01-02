// Fune Ships 船. The catalogue, with no dependency: every ship, its facts with their sources, and whose work each model is. The models themselves are in `./three`, `./pieces`, `./liners` and `./assets`.
export { CREDITS, type Credit } from "./data/credits.ts";
export { SOURCES, type Source, type SourceId } from "./data/sources.ts";
export type { Figure, ShipFacts, ShipKind, Words } from "./data/types.ts";
export { waterlineOf } from "./model/boats.ts";
export { type BoatId, isBoatId, type Detail, fileOf, hasFar, isShipId, SHIP_IDS, SHIPS, type Ship, type ShipId, shipOf, shipsOf, waterOf } from "./ships.ts";
