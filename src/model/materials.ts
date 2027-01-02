// The materials of the ships built from pieces, by name. The names and the looks are those of @johnmorrisdotca/uchusen-rockets, so a ship looks the same in both. Colours are sRGB.

/**
 * One material: its colour, how metal and how rough it is, and the group of fills it takes in a drawing.
 *
 * @example
 * ```ts
 * import { MATERIALS, type MaterialSpec } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const steel: MaterialSpec = MATERIALS.steel;
 * console.log(steel.color, steel.rough);
 * ```
 */
export interface MaterialSpec {
  color: string;
  metal: number;
  rough: number;
  fill: "hull" | "white" | "tile" | "metal" | "dark" | "bell" | "foam";
  /** How brightly it shines when the ship's lights are on. */
  glow?: number;
  glowColor?: string;
  /** How opaque it is, 0 to 1. Left out: solid. */
  opacity?: number;
}

/**
 * The materials that the pieces name, with their colours and finishes.
 *
 * @example
 * ```ts
 * import { MATERIALS } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * console.log(MATERIALS.steel.color); // #c3c7cb
 * ```
 */
export const MATERIALS = {
  "sail-white": { color: "#f9f7ed", metal: 0, rough: 0.9, fill: "white" },
  "sail-seam": { color: "#c5c8c4", metal: 0, rough: 0.88, fill: "white" },
  "yacht-deck": { color: "#e9e6db", metal: 0, rough: 0.68, fill: "white" },
  "yacht-hull": { color: "#f1f2ec", metal: 0.12, rough: 0.28, fill: "hull" },
  "yacht-bottom": { color: "#243843", metal: 0.12, rough: 0.69, fill: "hull" },
  "cabin-light": { color: "#ffce87", metal: 0, rough: 0.48, fill: "dark", glow: 1.35, glowColor: "#ffae4e" },
  "stern-light": { color: "#f4f8ff", metal: 0, rough: 0.45, fill: "white", glow: 2.5 },
  "sampan-paint": { color: "#3d716c", metal: 0, rough: 0.65, fill: "hull" },
  cane: { color: "#bb7d3b", metal: 0, rough: 0.84, fill: "metal" },
  reed: { color: "#e0b16a", metal: 0, rough: 0.81, fill: "metal" },
  ivory: { color: "#f5e4bd", metal: 0, rough: 0.42, fill: "white" },
  "paper-light": { color: "#ffae57", metal: 0, rough: 0.82, fill: "metal", glow: 1.6, glowColor: "#ff7c30" },
  "tile-roof": { color: "#533739", metal: 0, rough: 0.68, fill: "dark" },
  "tile-edge": { color: "#765553", metal: 0, rough: 0.6, fill: "dark" },
  teal: { color: "#184e53", metal: 0.25, rough: 0.43, fill: "hull" },
  "aqua-light": { color: "#6beddf", metal: 0, rough: 0.4, fill: "metal", glow: 1.35, glowColor: "#74fff0" },
  "ferry-green": { color: "#20644c", metal: 0.18, rough: 0.41, fill: "hull" },
  "ferry-yellow": { color: "#e4a938", metal: 0.12, rough: 0.47, fill: "metal" },
  "port-light": { color: "#ff4a37", metal: 0, rough: 0.24, fill: "metal", glow: 2.8 },
  "starboard-light": { color: "#44ff99", metal: 0, rough: 0.24, fill: "metal", glow: 2.8 },
  lacquer: { color: "#17171e", metal: 0.16, rough: 0.34, fill: "dark" },
  walnut: { color: "#693c28", metal: 0, rough: 0.66, fill: "dark" },
  teak: { color: "#a76a3e", metal: 0, rough: 0.62, fill: "metal" },
  "boat-cloth": { color: "#a32135", metal: 0, rough: 0.94, fill: "metal" },
  steel: { color: "#c3c7cb", metal: 1, rough: 0.3, fill: "hull" },
  soot: { color: "#17181a", metal: 0.2, rough: 0.85, fill: "dark" },
  dark: { color: "#1c1d20", metal: 0.4, rough: 0.55, fill: "dark" },
  bell: { color: "#2c2d31", metal: 0.55, rough: 0.42, fill: "bell" },
  "engine-metal": { color: "#6d7075", metal: 0.85, rough: 0.4, fill: "metal" },
  "engine-pale": { color: "#b9bcc0", metal: 0.6, rough: 0.5, fill: "metal" },
  white: { color: "#cfcfca", metal: 0, rough: 0.5, fill: "white" },
  "white-worn": { color: "#c4c2ba", metal: 0, rough: 0.58, fill: "white" },
  "deck-worn": { color: "#2a2b2d", metal: 0.1, rough: 0.78, fill: "dark" },
  "deck-grey": { color: "#5a676b", metal: 0.05, rough: 0.78, fill: "metal" },
  "house-white": { color: "#d6d6d1", metal: 0, rough: 0.5, fill: "white" },
  "hull-navy": { color: "#16213d", metal: 0.1, rough: 0.55, fill: "dark" },
  "ship-red": { color: "#8f1f22", metal: 0.05, rough: 0.6, fill: "metal" },
  "ship-blue": { color: "#123f86", metal: 0.1, rough: 0.5, fill: "metal" },
  "hull-orange-red": { color: "#c8431a", metal: 0, rough: 0.55, fill: "metal" },
  "winch-green": { color: "#4f8f80", metal: 0.1, rough: 0.5, fill: "metal" },
  "frame-steel": { color: "#3a3f45", metal: 0.35, rough: 0.6, fill: "dark" },
  "deck-tan": { color: "#b59a63", metal: 0, rough: 0.85, fill: "white" },
  "deck-pale": { color: "#7f95ab", metal: 0.05, rough: 0.6, fill: "white" },
  "hull-black": { color: "#1b1c1f", metal: 0.1, rough: 0.6, fill: "dark" },
  "deck-primer": { color: "#8a6d4f", metal: 0.05, rough: 0.85, fill: "white" },
  "deck-plum": { color: "#74585e", metal: 0.05, rough: 0.8, fill: "white" },
  "deck-charcoal": { color: "#17181a", metal: 0.05, rough: 0.8, fill: "dark" },
  "hull-charcoal": { color: "#111214", metal: 0.05, rough: 0.6, fill: "dark" },
  "deck-sky": { color: "#1f70aa", metal: 0.05, rough: 0.6, fill: "metal" },
  "liner-blue": { color: "#3f86c8", metal: 0.05, rough: 0.4, fill: "metal" },
  "liner-pale": { color: "#86b9de", metal: 0.05, rough: 0.45, fill: "white" },
  "glass-dome": { color: "#1d4a6b", metal: 0.3, rough: 0.1, fill: "dark" },
  "boat-orange": { color: "#e08a24", metal: 0, rough: 0.5, fill: "metal" },
  "slide-green": { color: "#55ab36", metal: 0, rough: 0.3, fill: "metal" },
  "slide-purple": { color: "#6d3a96", metal: 0, rough: 0.3, fill: "dark" },
  "slide-teal": { color: "#17949f", metal: 0, rough: 0.3, fill: "metal" },
  "slide-yellow": { color: "#e0b91c", metal: 0, rough: 0.3, fill: "metal" },
  "slide-pink": { color: "#cc3f7c", metal: 0, rough: 0.3, fill: "metal" },
  "water-pool": { color: "#2ea6c4", metal: 0.1, rough: 0.1, fill: "white" },
  "roof-blue": { color: "#2a6cab", metal: 0.05, rough: 0.5, fill: "metal" },
  "hull-indigo": { color: "#18244a", metal: 0.1, rough: 0.55, fill: "dark" },
  "hull-ink": { color: "#141d36", metal: 0.1, rough: 0.55, fill: "dark" },
  "hull-barge": { color: "#232427", metal: 0.1, rough: 0.68, fill: "dark" },
  "mark-white": { color: "#c9c6bd", metal: 0, rough: 0.7, fill: "white" },
  "mark-yellow": { color: "#c39a24", metal: 0, rough: 0.68, fill: "metal" },
  "ink-worn": { color: "#6a6e74", metal: 0.15, rough: 0.72, fill: "dark" },
  "gold-foil": { color: "#c8a24c", metal: 1, rough: 0.3, fill: "metal" },
  solar: { color: "#10163a", metal: 0.4, rough: 0.22, fill: "dark" },
  glass: { color: "#141c26", metal: 0.1, rough: 0.08, fill: "dark" },
  blue: { color: "#1d4f96", metal: 0.25, rough: 0.5, fill: "metal" },
  foam: { color: "#a9592a", metal: 0, rough: 0.8, fill: "foam" },
  yellow: { color: "#c9a227", metal: 0.1, rough: 0.6, fill: "metal" },
  sand: { color: "#c3b58c", metal: 0, rough: 1, fill: "white" },
  red: { color: "#a4322b", metal: 0.1, rough: 0.5, fill: "metal" },
  "hull-white-worn": { color: "#b9b7ae", metal: 0.3, rough: 0.62, fill: "white" },
  "hull-dawn-worn": { color: "#b87a2c", metal: 0.5, rough: 0.55, fill: "metal" },
  "hull-grey": { color: "#8b9097", metal: 0.65, rough: 0.45, fill: "metal" },
  blanket: { color: "#e3e0d8", metal: 0.05, rough: 0.9, fill: "white" },
  copper: { color: "#b8733a", metal: 1, rough: 0.34, fill: "metal" },
  foil: { color: "#cfd3d8", metal: 1, rough: 0.3, fill: "metal" },
  kapton: { color: "#b9893c", metal: 0.9, rough: 0.32, fill: "metal" },
  "pipe-steel": { color: "#b7bcc2", metal: 0.85, rough: 0.36, fill: "metal" },
  window: { color: "#16202c", metal: 0.1, rough: 0.1, fill: "dark", glow: 4.2, glowColor: "#ffe3a0" },
  "glass-clear": { color: "#c3dbe8", metal: 0.15, rough: 0.04, fill: "dark", opacity: 0.26 },
  "funnel-buff": { color: "#c88a4a", metal: 0, rough: 0.5, fill: "metal" },
  "mast-wood": { color: "#b5763c", metal: 0, rough: 0.6, fill: "metal" },
} as const satisfies Readonly<Record<string, MaterialSpec>>;
/**
 * The name of a material in `MATERIALS`.
 *
 * @example
 * ```ts
 * import { type MaterialName, MATERIALS } from "@johnmorrisdotca/fune-ships/pieces";
 *
 * const name: MaterialName = "steel";
 * console.log(MATERIALS[name].metal); // 1
 * ```
 */
export type MaterialName = keyof typeof MATERIALS;
