// Every model of the package as the bytes of its file, before it is packed. Gabriella's is a file already: see models/ and NOTICE.md.
import { readFileSync } from "node:fs";
import { LINER_IDS, LINER_MATERIALS, type LinerId, liner } from "../src/liners.ts";
import { MATERIALS, meshOf, type PieceShipId, piecesOf } from "../src/pieces.ts";
import { type Detail, type ShipId, shipOf } from "../src/ships.ts";
import { Part } from "./detail/kit.ts";
import { TITANIC, TITANIC_BITS } from "./detail/titanic.ts";
import { toGlb } from "./glb.ts";

export async function modelOf(id: ShipId, detail: Detail = "near"): Promise<Uint8Array> {
  const { name } = shipOf(id);
  if (id === "gabriella") return new Uint8Array(readFileSync(new URL("../models/gabriella.glb", import.meta.url)));
  if ((LINER_IDS as readonly string[]).includes(id)) return toGlb(liner(id as LinerId, detail === "near" ? "fine" : "coarse").buckets, LINER_MATERIALS, name);
  if (id === "titanic" && detail === "near") {
    const part = new Part();
    TITANIC.make(part);
    return part.glb(TITANIC.title, TITANIC.changes, TITANIC_BITS);
  }
  const pieces = piecesOf(id as PieceShipId, detail);
  const fixed = [], moving = new Map<string, { pivot: number[]; pieces: typeof pieces }>();
  for (const piece of pieces) {
    if (piece.kind === "lines" || !piece.part) {
      fixed.push(piece);
      continue;
    }
    const { name, pivot } = piece.part;
    const group = moving.get(name) ?? { pivot, pieces: [] };
    group.pieces.push(piece);
    moving.set(name, group);
  }
  const parts = [...moving].map(([name, { pivot, pieces }]) => ({ name, pivot, buckets: meshOf(pieces) }));
  return toGlb(meshOf(fixed), MATERIALS, name, parts);
}
