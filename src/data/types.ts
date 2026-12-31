// What the package says of a ship. A figure with no source is blank, never estimated.
import type { SourceId } from "./sources.ts";

/** A number or a text with where it came from. A figure with no source is blank: its value and its source are null. */
export interface Figure<T = number> {
  value: T | null;
  source: SourceId | null;
  note?: string;
  /** A few words that must stay beside the value wherever it is shown, such as "maiden voyage". */
  brief?: string;
  /** What other sources give, and why it was not the one chosen. */
  others?: readonly { value: T; source: SourceId; note: string }[];
}

/** landing: a rocket stage lands on it. recovery: it catches, fetches or carries spacecraft. cruise: a cruise ship. liner: an ocean liner. ferry: a car ferry. */
export type ShipKind = "landing" | "recovery" | "cruise" | "liner" | "ferry";
/** A text in English and in Japanese. */
export type Words = readonly [en: string, ja: string];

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
