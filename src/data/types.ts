// What the package says of a ship. A figure with no source is blank, never estimated.
import type { SourceId } from "./sources.ts";

/**
 * A number or a text with where it came from. A figure with no source is blank: its value and its source are null.
 *
 * @example
 * ```ts
 * import { type Figure, shipOf } from "@johnmorrisdotca/fune-ships";
 *
 * const length: Figure = shipOf("titanic").sizes["Hull length"];
 * console.log(length.value, length.source);
 * ```
 */
export interface Figure<T = number> {
  value: T | null;
  source: SourceId | null;
  note?: string;
  /** A few words that must stay beside the value wherever it is shown, such as "maiden voyage". */
  brief?: string;
  /** What other sources give, and why it was not the one chosen. */
  others?: readonly { value: T; source: SourceId; note: string }[];
}

/**
 * What a ship is for: `landing`, a rocket stage lands on it; `recovery`, it catches, fetches or carries spacecraft; `cruise`, a cruise ship; `liner`, an ocean liner; `ferry`, a passenger or car ferry; `boat`, a small working boat.
 *
 * @example
 * ```ts
 * import { type ShipKind, shipsOf } from "@johnmorrisdotca/fune-ships";
 *
 * const kind: ShipKind = "landing";
 * console.log(shipsOf(kind).length); // 9
 * ```
 */
export type ShipKind = "landing" | "recovery" | "cruise" | "liner" | "ferry" | "boat";
/**
 * A text in English and in Japanese.
 *
 * @example
 * ```ts
 * import { shipOf, type Words } from "@johnmorrisdotca/fune-ships";
 *
 * const about: Words = shipOf("titanic").about;
 * console.log(about[0], about[1]);
 * ```
 */
export type Words = readonly [en: string, ja: string];

/**
 * What the package says of a ship: its names, its sizes in metres, when it first sailed, and what its model is made from.
 *
 * @example
 * ```ts
 * import { type ShipFacts, SHIPS } from "@johnmorrisdotca/fune-ships";
 *
 * const longest: ShipFacts[] = SHIPS.filter(({ sizes }) => (sizes["Hull length"].value ?? 0) > 360);
 * console.log(longest.map(({ name }) => name));
 * ```
 */
export interface ShipFacts {
  id: string;
  kind: ShipKind;
  /** The ship's own name, in Latin letters. */
  name: string;
  /** The name as it is written in Japanese, where that is not in Latin letters. */
  nameJa?: string;
  /** One line about it. */
  about: Words;
  /** When it first sailed, entered service or was first used; `brief` says which. */
  first: Figure<string>;
  note: string;
  /** What the model is made from, and what of it is judged by eye. */
  drawnFrom: string;
  /** Metres. */
  sizes: Readonly<Record<string, Figure>>;
  more: Readonly<Record<string, Figure<number> | Figure<string>>>;
}

/** A figure with no value: "no source read here gives it". */
export const blank = (note: string): { value: null; source: null; note: string } => ({ value: null, source: null, note });
