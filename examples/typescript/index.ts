import { type Figure, isShipId, type Ship, type ShipId, shipOf, shipsOf } from "@johnmorrisdotca/fune-ships";
import { loadShip, type ShipModel } from "@johnmorrisdotca/fune-ships/three";

export const landing: ShipId[] = shipsOf("landing").map((ship: Ship) => ship.id);
export const lengthOf = (id: ShipId): Figure<number> => shipOf(id).sizes["Hull length"];

export async function float(asked: string, sea: number): Promise<ShipModel | undefined> {
  if (!isShipId(asked)) return undefined;
  const ship = await loadShip(asked, { detail: "far" });
  ship.root.position.y = sea - ship.water;
  return ship;
}
