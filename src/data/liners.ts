// The nine other large cruise liners: with Icon and Star of the Seas, two of the largest from each of five lines. How each looks is judged by eye; its sizes are sourced.
import type { SourceId } from "./sources.ts";
import { blank, type Figure, type ShipFacts, type Words } from "./types.ts";

interface Row {
  id: string;
  name: string;
  nameJa: string;
  line: string;
  source: SourceId;
  /** Length, width and tonnage, each with a source of its own where that is not the ship's article. */
  length: Figure;
  width: Figure;
  draught?: number;
  tonnage: number;
  about: Words;
}

const DRAWN = "This package's code. The hull is as long and as wide as its source says; the height of its decks, its colours and the shape of everything on them are judged by eye from photographs. No name, logo or hull artwork is drawn.";

const row = ({ id, name, nameJa, line, source, length, width, draught, tonnage, about }: Row): ShipFacts => ({
  id,
  kind: "cruise",
  name,
  nameJa,
  about,
  first: blank("Not looked up yet."),
  note: `A cruise liner of ${line}, drawn as it looks and not to its deck plans.`,
  drawnFrom: DRAWN,
  sizes: {
    "Hull length": length,
    "Hull width": width,
    Draught: draught === undefined ? blank("No source read here gives it. The model's water line is judged by eye.") : { value: draught, source },
  },
  more: { grossTonnage: { value: tonnage, source } },
});

const of = (source: SourceId) => (value: number, note?: string): Figure => ({ value, source, ...(note ? { note } : {}) });
const [utopia, world, euribia, jubilee, panorama, encore, bliss, aqua, star, discovery] = (["wikipedia-utopia-of-the-seas", "wikipedia-world-class", "wikipedia-msc-euribia", "wikipedia-carnival-jubilee", "wikipedia-carnival-panorama", "wikipedia-norwegian-encore", "wikipedia-norwegian-bliss", "wikipedia-norwegian-aqua", "wikipedia-star-princess", "wikipedia-discovery-princess"] as const).map(of);

export const LINERS: readonly ShipFacts[] = [
  row({ id: "utopia-of-the-seas", name: "Utopia of the Seas", nameJa: "ユートピア・オブ・ザ・シーズ", line: "Royal Caribbean", source: "wikipedia-utopia-of-the-seas", length: utopia(362.12), width: utopia(47.46), draught: 9.3, tonnage: 236473, about: ["Pools beside an open park, three twisting slides, two surf waves and a water theatre at the stern.", "吹き抜けの公園とプール、3本のスライダー、2つの波乗りプール、船尾の水上劇場があります。"] }),
  row({ id: "msc-world-america", name: "MSC World America", nameJa: "MSCワールド・アメリカ", line: "MSC Cruises", source: "wikipedia-world-class", length: world(333.3, "Given for the class."), width: world(47, "Given for the class."), tonnage: 216638, about: ["A swing out over the sea, a harbour of slides, and a long dry slide down the open stern.", "海の上に出るブランコ、スライダーの広場、船尾を下る長い滑り台があります。"] }),
  row({ id: "msc-euribia", name: "MSC Euribia", nameJa: "MSCエウリビア", line: "MSC Cruises", source: "wikipedia-msc-euribia", length: euribia(331), width: euribia(43), tonnage: 184011, about: ["A water park with a ropes course, a pool with a stage, and one under a glass roof.", "ロープ渡りのあるウォーターパーク、舞台付きのプール、ガラス屋根のプールがあります。"] }),
  row({ id: "carnival-jubilee", name: "Carnival Jubilee", nameJa: "カーニバル・ジュビリー", line: "Carnival", source: "wikipedia-carnival-jubilee", length: jubilee(344.5, "Given for its sisters; its own article gives 345 m at the load line."), width: jubilee(42), tonnage: 183521, about: ["A roller coaster round the funnel, three slides, ropes, golf and a beach pool.", "煙突を回るジェットコースター、3本のスライダー、ロープ渡り、ゴルフ、ビーチ風プールがあります。"] }),
  row({ id: "carnival-panorama", name: "Carnival Panorama", nameJa: "カーニバル・パノラマ", line: "Carnival", source: "wikipedia-carnival-panorama", length: panorama(323), width: panorama(37.2, "At the waterline."), draught: 8.25, tonnage: 133868, about: ["Pedal cars on a hanging rail, water slides over the lido, golf and a ropes course.", "空中レールのペダルカー、プールデッキのスライダー、ゴルフ、ロープ渡りがあります。"] }),
  row({ id: "norwegian-encore", name: "Norwegian Encore", nameJa: "ノルウェージャン・アンコール", line: "Norwegian", source: "wikipedia-norwegian-encore", length: encore(333.44), width: bliss(41.4, "At the waterline, from the 136 ft of its sister Norwegian Bliss. Its widest is 48.13 m."), draught: 8.7, tonnage: 169116, about: ["A race track on two levels, a slide that loops out over the sea, and a laser maze.", "2階建てのカート場、海の上に張り出すスライダー、レーザー迷路があります。"] }),
  row({ id: "norwegian-aqua", name: "Norwegian Aqua", nameJa: "ノルウェージャン・アクア", line: "Norwegian", source: "wikipedia-norwegian-aqua", length: aqua(321.9), width: aqua(41), tonnage: 156300, about: ["A slide that is also a coaster round the funnel, and dry slides down the ship's side.", "煙突を回るコースター型スライダーと、船の側面を下る滑り台があります。"] }),
  row({ id: "star-princess", name: "Star Princess", nameJa: "スター・プリンセス", line: "Princess", source: "wikipedia-star-princess", length: star(345.3), width: star(47.2), tonnage: 177882, about: ["A glass dome with a pool, a glider out over the sea, two lido pools and a glass sphere.", "プールのあるガラスドーム、海の上を滑るグライダー、2つのプール、ガラスの球体があります。"] }),
  row({ id: "discovery-princess", name: "Discovery Princess", nameJa: "ディスカバリー・プリンセス", line: "Princess", source: "wikipedia-discovery-princess", length: discovery(330), width: discovery(38.38), draught: 8.49, tonnage: 145000, about: ["Twin pools with fountains, a glass walk over the sea, and a court under glass.", "噴水のある2つのプール、海の上のガラスの通路、ガラス屋根の広場があります。"] }),
];
