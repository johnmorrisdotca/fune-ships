// The ships that bring rocket parts back, tow and carry them.
import type { ShipFacts } from "./types.ts";

export const RECOVERY: readonly ShipFacts[] = [
  {
    id: "bob",
    kind: "recovery",
    name: "Bob",
    about: ["It tows a drone ship out and lifts fairings from the sea.", "ドローン船を曳航し、海に落ちたフェアリングを引き上げます。"],
    first: { value: "2021", source: "space-offshore-bob", brief: "first year", note: "Built in 2009 to supply platforms at sea, and changed for this work between May and August 2021." },
    note: "It tows a drone ship out, and lifts the two halves of a fairing from the sea with its crane. It has room for four halves. It is named after Bob Behnken, one of the first two astronauts to fly on Dragon. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 85, source: "space-offshore-bob", note: "280 feet." },
      "Hull width": { value: 18, source: "space-offshore-bob", note: "60 feet." },
    },
    more: {
      nameFrom: { value: "It is named after Bob Behnken, one of the first two astronauts to fly on Dragon.", source: "space-offshore-bob" },
    },
  },
  {
    id: "doug",
    kind: "recovery",
    name: "Doug",
    about: ["Bob's twin, for the same work.", "ボブの姉妹船で、同じ仕事をします。"],
    first: { value: "2021", source: "space-offshore-doug", brief: "first year", note: "Built in 2009 to supply platforms at sea." },
    note: "Bob's twin, for the same work. The two are drawn alike, but for how the crane lies. It is named after Doug Hurley, one of the first two astronauts to fly on Dragon. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 85, source: "space-offshore-doug", note: "280 feet." },
      "Hull width": { value: 18, source: "space-offshore-doug", note: "60 feet." },
    },
    more: {
      nameFrom: { value: "It is named after Doug Hurley, one of the first two astronauts to fly on Dragon.", source: "space-offshore-doug" },
    },
  },
  {
    id: "shannon",
    kind: "recovery",
    name: "Shannon",
    about: ["It lifts a Dragon capsule aboard and has a helicopter deck.", "ドラゴン宇宙船を引き上げる船。ヘリコプター甲板もあります。"],
    first: { value: "2018", source: "wikipedia-mv-shannon", brief: "first year with SpaceX", note: "Built in 2009. Called GO Navigator until 2022." },
    note: "It meets a Dragon capsule in the sea. The frame at its stern lifts the capsule aboard, and a helicopter can land on it. It is named after Shannon Walker, the first of NASA's women to fly on Dragon. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 49.85, source: "wikipedia-mv-shannon" },
      "Hull width": { value: 10.97, source: "wikipedia-mv-shannon" },
      "Hull depth": { value: 3.66, source: "wikipedia-mv-shannon" },
    },
    more: {
      nameFrom: { value: "It is named after Shannon Walker, the first of NASA's women to fly on Dragon.", source: "space-offshore-shannon" },
    },
  },
  {
    id: "megan",
    kind: "recovery",
    name: "Megan",
    about: ["Shannon's twin, a little longer.", "シャノンの姉妹船で、少し長い船です。"],
    first: { value: "2016", source: "wikipedia-mv-megan", brief: "first year with SpaceX", note: "Launched in 2010. Called GO Searcher until 2022." },
    note: "Shannon's twin, for the same work. Retired in June 2025. The two are drawn alike but for their length. It is named after Megan McArthur, the second of NASA's women to fly on Dragon. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 52, source: "wikipedia-mv-megan" },
      "Hull width": { value: 11, source: "wikipedia-mv-megan" },
      "Hull depth": { value: 3.66, source: "wikipedia-mv-megan", note: "12 feet." },
    },
    more: {
      nameFrom: { value: "It is named after Megan McArthur, the second of NASA's women to fly on Dragon.", source: "space-offshore-megan" },
    },
  },
  {
    id: "ms-tree",
    kind: "recovery",
    name: "Ms. Tree",
    about: ["It caught falling fairings in a net held up by four arms.", "4本の腕で張った網で、落ちてくるフェアリングを受け止めました。"],
    first: { value: "2017", source: "space-offshore-ms-tree", brief: "first year with SpaceX", note: "Built in 2014 as a fast crew boat, and called Mr. Steven until June 2019. Its first catch was on 2019-06-25." },
    note: "It caught falling halves of Falcon's fairings in a net of about 3,600 square metres, held up by four arms. Seven landed in it before the work ended in April 2021. It is drawn with the arms and the net of its later years. Its name is a play on the word mystery. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 62.5, source: "space-offshore-ms-tree", note: "205 feet." },
      "Hull width": { value: 10.4, source: "space-offshore-ms-tree", note: "34 feet." },
    },
    more: {
      nameFrom: { value: "Its name is a play on the word mystery.", source: "wikipedia-fairing-recovery" },
    },
  },
  {
    id: "ms-chief",
    kind: "recovery",
    name: "Ms. Chief",
    about: ["Ms. Tree's twin, so that both halves of a fairing could be caught.", "ミズ・ツリーの姉妹船。フェアリングの両半分を受け止めるための2隻目です。"],
    first: { value: "2019", source: "space-offshore-ms-chief", brief: "first year with SpaceX", note: "Built in 2014 as a fast crew boat. Its first catch was on 2020-07-20." },
    note: "Ms. Tree's twin, for the same work, so that both halves of one fairing could be caught. It caught two, and left with Ms. Tree in April 2021. A post on its bow holds the front arms with cables. Its name is a play on the word mischief. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 62.5, source: "space-offshore-ms-chief", note: "205 feet." },
      "Hull width": { value: 10.4, source: "space-offshore-ms-chief", note: "34 feet." },
    },
    more: {
      nameFrom: { value: "Its name is a play on the word mischief.", source: "space-offshore-ms-chief" },
    },
  },
  {
    id: "youll-thank-me-later",
    kind: "recovery",
    name: "You'll Thank Me Later",
    about: ["A barge that carries Starships lying down under a white cover.", "スターシップを横にして、白い覆いの下に載せて運ぶはしけです。"],
    first: { value: "2025-12-30", source: "cenap-starship-barge", brief: "first seen at work", note: "It brought equipment to Brownsville, before it had its cover. The barge is Marmac 31." },
    note: "It takes Starships and Super Heavies from Texas to Florida, lying down under its white cover. It has no engines, so a tug tows it. Just Read the Instructions is to join it in this work. Its name carries on the custom of naming SpaceX's ships in the manner of the spaceships in Iain M. Banks' novels. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 79.25, source: "cenap-starship-barge", note: "260 feet." },
      "Hull width": { value: 21.95, source: "cenap-starship-barge", note: "72 feet." },
    },
    more: {
      nameFrom: { value: "Its name carries on the custom of naming SpaceX's ships in the manner of the spaceships in Iain M. Banks' novels.", source: "orbital-radar-youll-thank-me-later" },
    },
  },
  {
    id: "liberty-star",
    kind: "recovery",
    name: "Liberty Star",
    about: ["It towed home the Space Shuttle's boosters.", "スペースシャトルのブースターを曳航して持ち帰った船です。"],
    first: { value: "1981-01", source: "wikipedia-nasa-recovery-ship", brief: "delivered", note: "Built in 1980 near Jacksonville, Florida." },
    note: "It brought back one of the Space Shuttle's two boosters after each launch: divers made the empty booster float on its side, and the ship towed it home. The four reels on its deck wound up the parachutes. In August 2012 it was given to the U.S. Merchant Marine Academy, to train sailors. No source read here says where its name comes from. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn. What stands where is from NASA's deck plans.",
    sizes: {
      "Hull length": { value: 53.6, source: "nasa-srb-ships", note: "176 feet." },
      "Hull width": { value: 11.3, source: "nasa-srb-ships", note: "37 feet." },
      "Hull depth": { value: 4.6, source: "nasa-srb-ships", note: "15 feet, from the main deck to the bottom of the keel." },
    },
    more: {
      nameFrom: { value: null, source: null, note: "No source read here says where its name comes from." },
      plans: { value: "NASA's own drawings of the main deck, the raised deck and the bridge", source: "nasa-srb-ships-drawings" },
      after: { value: "Training ship of the U.S. Merchant Marine Academy", source: "marad-liberty-star", note: "Agreed on 21 August 2012." },
    },
  },
  {
    id: "freedom-star",
    kind: "recovery",
    name: "Freedom Star",
    about: ["Liberty Star's twin, which brought back the other booster.", "リバティ・スターの姉妹船で、もう1本のブースターを持ち帰りました。"],
    first: { value: "1981-01", source: "wikipedia-nasa-recovery-ship", brief: "delivered", note: "Built in 1980 near Jacksonville, Florida." },
    note: "Liberty Star's twin, which brought back the other booster. Between launches the two also towed the Shuttle's orange tanks from Louisiana to Florida. The two are drawn alike, but for how the crane stands. It has been a sailors' training ship in Maryland since 2015. No source read here says where its name comes from. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn. What stands where is from NASA's deck plans.",
    sizes: {
      "Hull length": { value: 53.6, source: "nasa-srb-ships", note: "176 feet." },
      "Hull width": { value: 11.3, source: "nasa-srb-ships", note: "37 feet." },
      "Hull depth": { value: 4.6, source: "nasa-srb-ships", note: "15 feet, from the main deck to the bottom of the keel." },
    },
    more: {
      nameFrom: { value: null, source: null, note: "No source read here says where its name comes from." },
      plans: { value: "NASA's own drawings of the main deck, the raised deck and the bridge", source: "nasa-srb-ships-drawings" },
      after: { value: "Training ship at Piney Point, Maryland", source: "wikipedia-freedom-star", note: "Since 6 November 2015." },
    },
  },
  {
    id: "harvey-stone",
    kind: "recovery",
    name: "Harvey Stone",
    about: ["The ship that tows Jacklyn and looks after her at sea.", "ジャックリンを曳航し、海上で支える船です。"],
    first: { value: "2024-06", source: "space-offshore-harvey-stone", brief: "first month with Blue Origin", note: "Built in 2016 to serve an oil field in the Gulf of Mexico." },
    note: "It tows Jacklyn, the barge that New Glenn's first stage lands on, and looks after her at sea. It first towed her from France to Florida, in August 2024. It is drawn as it was that year, with the deck, the containers and the domes that were added for this work. No source read here says where its name comes from. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn. What stands where is from its designer's drawing.",
    sizes: {
      "Hull length": { value: 64.8, source: "robert-allan-harvey-stone" },
      "Hull width": { value: 18, source: "robert-allan-harvey-stone" },
      "Hull depth": { value: 7.8, source: "robert-allan-harvey-stone" },
    },
    more: {
      nameFrom: { value: null, source: null, note: "No source read here says where its name comes from." },
      plans: { value: "Its designer's own drawing of the decks and the side", source: "robert-allan-harvey-stone" },
    },
  },
];
