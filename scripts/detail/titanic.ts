// RMS Titanic in detail, as she was finished in 1912: her hull lofted from the outlines of the builders' own deck plans, every porthole where the profile has it, and her boats, davits, cranes, rigging and
// screws. Measured from The Shipbuilder's plates of June 1911 and the measurements in the British inquiry's report of 1912, with photographs of 1910 to 1912 for what a plan does not show. No name, flag or
// emblem is drawn. x = 0 is the middle of her length, +x her bow, +z her starboard side, y = 0 her keel.
import { lift } from "../../src/model/titanicplan.ts";
import type { Part } from "./kit.ts";
import { boatDeck, cells, superstructure } from "./titanic-decks.ts";
import { boats, gear } from "./titanic-gear.ts";
import { hull, stern } from "./titanic-hull.ts";
import { funnels, masts } from "./titanic-rigging.ts";

/** Every piece of the ship, each on its own so a check can count them. */
export const TITANIC_PIECES: Readonly<Record<string, (part: Part) => void>> = { hull, stern, decks: cells, superstructure, boatDeck, funnels, masts, boats, gear };

function ship(part: Part): void {
  for (const make of Object.values(TITANIC_PIECES)) make(part);
  part.bend(([x, y]) => lift(x, y));
}

const changes = "Made by this package's own code. No model was used. Its hull, decks, houses, funnels, boats and portholes are measured from the plans in The Shipbuilder of June 1911, and what a plan does not show is judged from photographs of 1910 to 1912. No flag, lettering or emblem is drawn.";
/** 16 bits over 270 m, so a rail is drawn to the nearest 4 mm. */
export const TITANIC_BITS = 16;
export const TITANIC = { title: "RMS Titanic", changes, make: ship } as const;
