import type { Ship, ShipKind } from "../src/index.ts";
import type { View } from "./stage.ts";

export type Language = "en" | "ja";
type Pair = readonly [string, string];

const WORDS = {
  title: ["Choose a ship", "船を選ぶ"],
  view: ["View", "見る場所"],
  night: ["Lights on", "明かりをつける"],
  day: ["Daylight", "昼にする"],
  far: ["Light model", "軽いモデル"],
  turn: ["Drag to look round.", "ドラッグすると、見る向きが変わります。"],
  facts: ["Facts", "データ"],
  use: ["Put it in your page", "ページに置く"],
  none: ["no source read gives it", "出典が見つかっていません"],
  source: ["source", "出典"],
  first: ["First sailed or used", "就航・初使用"],
  waiting: ["Bringing the ship in…", "船を読み込んでいます…"],
  failed: ["The ship could not be loaded. Choose it again.", "読み込めませんでした。もう一度選んでください。"],
} as const satisfies Record<string, Pair>;
export type Word = keyof typeof WORDS;

export const KINDS: Record<ShipKind, Pair> = {
  cruise: ["Cruise ships", "クルーズ客船"],
  liner: ["Ocean liner", "定期客船"],
  ferry: ["Ferry", "フェリー"],
  landing: ["Rocket landing ships", "ロケット着地船"],
  recovery: ["Recovery ships", "回収船"],
};
export const VIEW_NAMES: Record<View, Pair> = {
  whole: ["Whole ship", "全体"],
  side: ["Side", "横"],
  bow: ["Bow", "船首"],
  stern: ["Stern", "船尾"],
  decks: ["Decks", "デッキ"],
  above: ["From above", "真上"],
};
/** The names of the figures that the facts table shows; `metres` for those that are lengths. */
export const FIGURES: Record<string, Pair> = {
  "Hull length": ["Length", "全長"],
  "Hull width": ["Width of the hull", "船体の幅"],
  "Deck width": ["Width of the deck", "デッキの幅"],
  "Deck length": ["Length of the deck", "デッキの長さ"],
  "Widest point": ["Widest point", "最大幅"],
  "Hull depth": ["Depth of the hull", "船体の深さ"],
  Draught: ["Depth in the water", "喫水"],
};

const pick = (language: Language, pair: Pair): string => pair[language === "ja" ? 1 : 0];
export const say = (language: Language, word: Word): string => pick(language, WORDS[word]);
export const both = pick;
export const nameOf = (language: Language, ship: Ship): string => (language === "ja" ? (ship.nameJa ?? ship.name) : ship.name);
