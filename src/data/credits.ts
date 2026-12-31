// Whose work the models are, for a credits page. A model that is not here is this package's own, under its MIT licence.

/**
 * Whose work a model is, with the words that its licence asks for.
 *
 * @example
 * ```ts
 * import { type Credit, CREDITS } from "@johnmorrisdotca/fune-ships";
 *
 * const credit: Credit = CREDITS[0];
 * console.log(`${credit.title}, ${credit.author}, ${credit.licence}`);
 * ```
 */
export interface Credit {
  /** The ship whose model it is. */
  ship: string;
  title: string;
  author: string;
  authorUrl: string;
  url: string;
  licence: string;
  licenceUrl: string;
  /** What was changed. The licence asks for this. */
  changes: string;
}

/**
 * The credits for models that are not this package's own. Show a ship's credit wherever you show the ship.
 *
 * @example
 * ```ts
 * import { CREDITS } from "@johnmorrisdotca/fune-ships";
 *
 * for (const { ship, author, licence } of CREDITS) console.log(ship, author, licence);
 * // gabriella FHA_studios CC BY 4.0
 * ```
 */
export const CREDITS: readonly Credit[] = [
  {
    ship: "gabriella",
    title: "Viking Line M/S Gabriella (1992)(2016)",
    author: "FHA_studios",
    authorUrl: "https://sketchfab.com/FHA_ships",
    url: "https://sketchfab.com/3d-models/viking-line-ms-gabriella-19922016-1fae46bf9a0b49fbac0c42e9a0b223b6",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    changes: "Reduced from 77,339 triangles; the line's name, the ship's name, the emblem and the wave lines removed; set to the sourced length with the keel at height 0; near-white paint a little darker.",
  },
];
