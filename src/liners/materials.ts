// The colours and finishes that the liners use, by name. Colours are sRGB. `glow` is how brightly a material shines when the ship's lights are on.
/**
 * A material of the liners. `glow` is how brightly it shines when the ship's lights are on.
 *
 * @example
 * ```ts
 * import { LINER_MATERIALS, type LinerMaterial } from "@johnmorrisdotca/fune-ships/liners";
 *
 * const white: LinerMaterial = LINER_MATERIALS.white;
 * console.log(white.color, white.rough);
 * ```
 */
export interface LinerMaterial { color: string; metal: number; rough: number; fill: "white" | "dark" | "metal" | "hull"; glow?: number; glowColor?: string; opacity?: number }
const m = (color: string, rough = 0.55, metal = 0, fill: LinerMaterial["fill"] = "metal", extra: Partial<LinerMaterial> = {}): LinerMaterial => ({ color, metal, rough, fill, ...extra });

/**
 * The colours and finishes that the liners use, by name.
 *
 * @example
 * ```ts
 * import { LINER_MATERIALS } from "@johnmorrisdotca/fune-ships/liners";
 *
 * console.log(LINER_MATERIALS.white.color); // #eceeed
 * ```
 */
export const LINER_MATERIALS = {
  white: m("#eceeed", 0.45, 0, "white"),
  shade: m("#c4c9cb", 0.6, 0, "white"),
  grey: m("#8d9498", 0.6, 0.1),
  steel: m("#b9bfc3", 0.35, 0.7),
  dark: m("#23272c", 0.6, 0.1, "dark"),
  black: m("#101215", 0.5, 0.1, "dark"),
  glass: m("#1b2a36", 0.12, 0.35, "dark"),
  "glass-blue": m("#275c78", 0.12, 0.35, "dark"),
  "glass-lit": m("#33434d", 0.15, 0.2, "dark", { glow: 1.6, glowColor: "#ffc983" }),
  "glass-roof": m("#7fb0c6", 0.08, 0.2, "white", { opacity: 0.45 }),
  "rail-glass": m("#a9cbd6", 0.1, 0.1, "white", { opacity: 0.38 }),
  "rail-blue": m("#5fa3bd", 0.1, 0.1, "white", { opacity: 0.5 }),
  teak: m("#b98f62", 0.85, 0, "white"),
  "teak-pale": m("#cdb48c", 0.85, 0, "white"),
  "deck-blue": m("#2d77ab", 0.75),
  "deck-green": m("#4b8f58", 0.85),
  "deck-grey": m("#9aa09f", 0.85),
  "deck-red": m("#a5523f", 0.85),
  turf: m("#5a9b3c", 0.95),
  leaf: m("#3d7a34", 0.95, 0, "dark"),
  "leaf-pale": m("#6da144", 0.95, 0, "dark"),
  trunk: m("#7a5a3c", 0.9, 0, "dark"),
  sand: m("#dcc89a", 0.95, 0, "white"),
  water: m("#27b3d3", 0.06, 0.05, "white", { glow: 0.5, glowColor: "#35d5ee" }),
  "water-deep": m("#1690bd", 0.06, 0.05, "white", { glow: 0.5, glowColor: "#1fb4e0" }),
  "water-hot": m("#6fd8de", 0.08, 0.05, "white", { glow: 0.6, glowColor: "#7ff0f0" }),
  foam: m("#f4fbfd", 0.5, 0, "white"),
  tile: m("#d7e8ea", 0.4, 0, "white"),
  "boat-orange": m("#e8622a", 0.45),
  "boat-yellow": m("#f2b51d", 0.45),
  "boat-hull": m("#f0f0ec", 0.45, 0, "white"),
  "hull-boot": m("#7d2326", 0.7, 0, "dark"),
  "hull-sky": m("#7fb2de", 0.35),
  "hull-ice": m("#8cc3ea", 0.35),
  "hull-azure": m("#3f86c8", 0.35),
  "hull-navy": m("#15306f", 0.35, 0, "dark"),
  "hull-cobalt": m("#1d3f9f", 0.35, 0, "dark"),
  "funnel-ink": m("#16233a", 0.4, 0.2, "dark"),
  "funnel-red": m("#b71f2e", 0.35),
  "funnel-blue": m("#1f3f94", 0.35, 0, "dark"),
  red: m("#cf2f33", 0.4),
  orange: m("#ee7a22", 0.4),
  yellow: m("#f3c321", 0.4),
  lime: m("#8dc63f", 0.4),
  green: m("#2f9e58", 0.4),
  teal: m("#1fa7a5", 0.35),
  aqua: m("#5fd0cb", 0.3),
  blue: m("#2a6fc9", 0.35),
  purple: m("#6c3d9c", 0.35, 0, "dark"),
  pink: m("#e2508f", 0.4),
  skin: m("#c98f6d", 0.8),
  cloth: m("#e6dfd0", 0.95, 0, "white"),
  "cloth-blue": m("#2f6fb0", 0.95),
  lamp: m("#fff2d2", 0.4, 0, "white", { glow: 2.4, glowColor: "#ffdf9e" }),
  "screen-a": m("#1c6fb8", 0.4, 0, "metal", { glow: 1.6, glowColor: "#2f9bf0" }),
  "screen-b": m("#ef7f3b", 0.4, 0, "metal", { glow: 1.6, glowColor: "#ff8f45" }),
  "screen-c": m("#1aa58c", 0.4, 0, "metal", { glow: 1.6, glowColor: "#25d6b4" }),
  "neon-pink": m("#e23e95", 0.3, 0, "metal", { glow: 2.4, glowColor: "#ff4fae" }),
  chartreuse: m("#b4c832", 0.5),
  "glass-dome": m("#1c4a7c", 0.08, 0.3, "dark", { opacity: 0.86 }),
  "led-blue": m("#e6ebef", 0.4, 0, "white", { glow: 2.6, glowColor: "#1238ff" }),
  "neon-violet": m("#a765d8", 0.4, 0, "metal", { glow: 1.5, glowColor: "#b04dff" }),
  "neon-blue": m("#3aa0f0", 0.3, 0, "metal", { glow: 2.4, glowColor: "#4fb4ff" }),
} as const satisfies Readonly<Record<string, LinerMaterial>>;
/**
 * The name of a material in `LINER_MATERIALS`.
 *
 * @example
 * ```ts
 * import { LINER_MATERIALS, type Mat } from "@johnmorrisdotca/fune-ships/liners";
 *
 * const name: Mat = "white";
 * console.log(LINER_MATERIALS[name].rough);
 * ```
 */
export type Mat = keyof typeof LINER_MATERIALS;
