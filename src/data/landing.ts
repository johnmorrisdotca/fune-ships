// The ships that rocket stages land on, or are caught by.
import type { ShipFacts } from "./types.ts";

export const LANDING: readonly ShipFacts[] = [
  {
    id: "ocisly",
    kind: "landing",
    name: "Of Course I Still Love You",
    about: ["The first drone ship a rocket stage landed on and stayed, in 2016.", "2016年、ロケットの第1段が初めて着地に成功したドローン船です。"],
    first: { value: "2015-06", source: "wikipedia-asds", brief: "entered service", note: "On the Marmac 304 hull. It incorporated a steel blast wall." },
    note: "The first drone ship to carry a rocket stage that landed on one, in 2016. It has been based at Long Beach since 2021. Its thrusters fold up along its sides, and the corners of its deck have been cut back since it moved. It is named after a spaceship in Iain M. Banks' novel The Player of Games. No name, target mark or logo is drawn: its deck carries only plain rings. The equipment is measured from photographs against the hull.",
    drawnFrom: "This package's code. Its hull is the size its owner gives; the deck, walls and equipment are this ship's own, measured from photographs against that hull. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 91.44, source: "mcdonough-barges", note: "300 feet. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Hull width": { value: 30.48, source: "mcdonough-barges", note: "100 feet. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Hull depth": { value: 6.02, source: "mcdonough-barges", note: "19 feet 9 inches. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Deck width": { value: 46, source: "space-offshore-ocisly", note: "150 feet.", others: [{ value: 51.82, source: "wikipedia-asds", note: "170 feet, for the first barge of this kind; this ship's size is said to be nearly identical." }] },
    },
    more: {
      nameFrom: { value: "It is named after a spaceship in Iain M. Banks' novel The Player of Games.", source: "space-offshore-ocisly" },
    },
  },
  {
    id: "jrti",
    kind: "landing",
    name: "Just Read the Instructions",
    about: ["A drone ship with straight sides and four large thrusters at its corners.", "まっすぐな側面と、四隅の大きなスラスターが特徴のドローン船です。"],
    first: { value: "2016-01-17", source: "wikipedia-asds", brief: "first use", note: "On the Marmac 303 hull, the third of these ships and the second of this name. Refitted with four larger thrusters in 2019 and 2020." },
    note: "It made its last landing on 21 April 2026. It is to carry Starship and Super Heavy from Texas to Florida instead, as You'll Thank Me Later does. Its deck has straight sides, and its thrusters stand in drums at its corners. It is named after a spaceship in Iain M. Banks' novel The Player of Games. No name, target mark or logo is drawn: its deck carries only plain rings. The equipment is measured from photographs against the hull.",
    drawnFrom: "This package's code. Its hull is the size its owner gives; the deck, walls and equipment are this ship's own, measured from photographs against that hull. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 91.44, source: "mcdonough-barges", note: "300 feet. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Hull width": { value: 30.48, source: "mcdonough-barges", note: "100 feet. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Hull depth": { value: 6.02, source: "mcdonough-barges", note: "19 feet 9 inches. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Deck width": { value: 46, source: "space-offshore-jrti", note: "150 feet." },
    },
    more: {
      nameFrom: { value: "It is named after a spaceship in Iain M. Banks' novel The Player of Games.", source: "space-offshore-jrti" },
    },
  },
  {
    id: "asog",
    kind: "landing",
    name: "A Shortfall of Gravitas",
    about: ["A drone ship that needs no tug to reach the landing area.", "曳船なしで着地海域まで行けるドローン船です。"],
    first: { value: "2021-07-09", source: "wikipedia-asds", brief: "first sea trials", note: "On the Marmac 302 hull." },
    note: "It needs no tug to reach the landing area. The robot that holds a landed stage lives with the ship's other equipment under one black housing. Its name plays on that of a spaceship in Iain M. Banks' novel Look to Windward, Experiencing A Significant Gravitas Shortfall. No name, target mark or logo is drawn: its deck carries only plain rings. The equipment is measured from photographs against the hull.",
    drawnFrom: "This package's code. Its hull is the size its owner gives; the deck, walls and equipment are this ship's own, measured from photographs against that hull. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 91.44, source: "mcdonough-barges", note: "300 feet. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Hull width": { value: 30.48, source: "mcdonough-barges", note: "100 feet. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Hull depth": { value: 6.02, source: "mcdonough-barges", note: "19 feet 9 inches. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Deck width": { value: 40, source: "space-offshore-asog", brief: "estimated by its source", note: "130 feet. Photographs from above show about 44 metres against the hull's sourced width, and it is drawn so." },
    },
    more: {
      nameFrom: { value: "Its name plays on that of a spaceship in Iain M. Banks' novel Look to Windward, Experiencing A Significant Gravitas Shortfall.", source: "space-offshore-asog" },
    },
  },
  {
    id: "jrti-2015",
    kind: "landing",
    name: "Just Read the Instructions (2015)",
    about: ["The first drone ship, as it was for the landing attempts of 2015.", "2015年の着地実験のときの、最初のドローン船の姿です。"],
    first: { value: "2015-01-10", source: "wikipedia-asds", brief: "first landing attempt", note: "On the Marmac 300 hull. It was in service from November 2014 to May 2015." },
    note: "SpaceX's first drone ship, used for two landing attempts, on 10 January and 14 April 2015. Neither stage was left standing. Its deck's wings then went to the second ship of this name. It is drawn as it was in April 2015. Its source gives it four thrusters; the two that the photographs show are drawn, one down in the water and one swung up. It is named after a spaceship in Iain M. Banks' novel The Player of Games. No name, target mark or logo is drawn: its deck carries only plain rings. The equipment is measured from photographs against the hull.",
    drawnFrom: "This package's code. Its hull is the size its owner gives; the deck, walls and equipment are this ship's own, measured from photographs against that hull. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 91.44, source: "mcdonough-barges", note: "300 feet. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Hull width": { value: 30.48, source: "mcdonough-barges", note: "100 feet. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Hull depth": { value: 6.02, source: "mcdonough-barges", note: "19 feet 9 inches. The barge it is built on, one of three the same. Its owner's list was read only through a search engine's quote of it." },
      "Deck width": { value: 51.82, source: "wikipedia-asds", note: "170 feet. Photographs show the deck itself about 46 metres wide against the hull's sourced width, and open frames at its sides that reach about 52 metres. It is drawn so." },
    },
    more: {
      nameFrom: { value: "It is named after a spaceship in Iain M. Banks' novel The Player of Games.", source: "space-offshore-jrti" },
    },
  },
  {
    id: "jacklyn",
    kind: "landing",
    name: "Jacklyn",
    about: ["The landing barge of New Glenn's first stage.", "ニューグレンの第1段を受け止める着地用の船です。"],
    first: { value: "2025-11-13", source: "wikipedia-lpv-1", brief: "first landing", note: "New Glenn's first stage, on its second flight." },
    note: "New Glenn's landing barge, built for that work; its papers call it Landing Platform Vessel 1. She is named after Jacklyn Bezos, the mother of Blue Origin's founder. A ship tows it out, and it then holds its own place at sea. No name, feather or logo is drawn. Its houses and equipment are measured from a photograph against the hull; its stern is not in that photograph and is drawn plain.",
    drawnFrom: "This package's code. The hull is the size its source gives; the houses, masts and equipment are measured from one photograph from the air against that hull. Its stern is not in that photograph, so it is plain. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 115.9, source: "wikipedia-lpv-1" },
      "Hull width": { value: 45.72, source: "wikipedia-lpv-1" },
      "Hull depth": { value: 6.706, source: "wikipedia-lpv-1" },
    },
    more: {
      nameFrom: { value: "She is named after Jacklyn Bezos, the mother of Blue Origin's founder.", source: "wikipedia-lpv-1" },
    },
  },
  {
    id: "roi",
    kind: "landing",
    name: "Return On Investment",
    about: ["The landing barge planned for Neutron, drawn from its maker's picture.", "ニュートロン用に計画されている着地船。メーカーの想像図をもとにしています。"],
    first: { value: null, source: null, note: "It was still being built when this was read, on 2026-12-24, and no landing on it is planned before Neutron's second flight.", brief: "not yet" },
    note: "The landing barge for Neutron, still being built and not yet used, as read on 2026-12-24. It is made from Oceanus, a barge that carried cargo, and is to have thrusters that hold it in place and shields for what stands on its deck. Its name is a business term, and fits a ship that brings a rocket back to fly again. No photograph of the finished ship was found, so all that stands on the hull is drawn from the maker's own picture, and may change. No name or logo is drawn, on the deck either.",
    drawnFrom: "This package's code. The hull is as long as its maker says, and as wide and as deep as the barge it is made from; the houses, masts and paint are measured from the maker's one picture against that hull. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 121.92, source: "satnews-return-on-investment", brief: "announced", note: "400 feet." },
      "Hull width": { value: 32, source: "marinelink-oceanus", note: "105 feet: the barge that it is made from." },
    },
    more: {
      nameFrom: { value: "Its name is a business term, and fits a ship that brings a rocket back to fly again.", source: "orbital-radar-return-on-investment" },
    },
  },
  {
    id: "linghangzhe",
    kind: "landing",
    name: "Linghangzhe",
    about: ["A Chinese ship that catches a rocket stage with wires across a tall frame.", "高い枠に張ったワイヤーでロケットを受け止める、中国の船です。"],
    first: { value: "2026-07-10", source: "chinadaily-sea-catch", brief: "first catch", note: "The first stage of Long March 10B, on its first flight. The ship was delivered in late 2025, before its frame was put on." },
    note: "It does not have a stage land on its deck: hooks on the stage catch wires stretched across the tall frame, and the wires move on rails to meet it. How high the frame is, and where the wires lie, are judged from photographs. Its name is also given as Pathfinder. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 144, source: "china-in-space-linghangzhe" },
      "Hull width": { value: 50, source: "china-in-space-linghangzhe", note: "Taken as the width over the orange boxes on its sides." },
    },
    more: {
      nameFrom: { value: "Its name is also given as Pathfinder.", source: "china-in-space-linghangzhe" },
    },
  },
  {
    id: "xingji-guihang",
    kind: "landing",
    name: "Xingji Guihang",
    about: ["A Chinese landing barge with its deck between two walls.", "2枚の壁の間に着地用の甲板がある、中国の船です。"],
    first: { value: "2025", source: "baird-interstellar-return", brief: "delivered", note: "The review of it is from January 2026, after its delivery." },
    note: "It is a barge that holds its own place at sea, made for the first stage of iSpace's Hyperbola-3. Its landing deck lies between two walls that shield what is behind them. Its name means Interstellar Return. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn.",
    sizes: {
      "Hull length": { value: 100, source: "baird-interstellar-return" },
      "Hull width": { value: 42, source: "baird-interstellar-return" },
      "Hull depth": { value: 6.5, source: "baird-interstellar-return" },
    },
    more: {
      nameFrom: { value: "Its name means Interstellar Return.", source: "baird-interstellar-return" },
    },
  },
  {
    id: "tianju",
    kind: "landing",
    name: "Tianju",
    about: ["A Chinese landing ship whose deck stands out over both sides of the hull.", "甲板が船体の両側に張り出した、中国の着地船です。"],
    first: { value: "2026-11-26", source: "sohu-tianju", brief: "launched at the shipyard", note: "It had not begun its work when this was read, on 2026-12-24." },
    note: "It sails under its own power and holds its own place at sea, for rockets that leave from Hainan's commercial launch site. Its landing deck stands out over both sides of its hull, between two rows of walls against the blast. It is drawn as it was at its launch, with its deck still in its first coat of paint, and its stern is drawn plain, since it was not finished in the one photograph of it. Its name is written with the Chinese characters for sky and for lifting. Drawn from photographs against its length. No name or logo is drawn.",
    drawnFrom: "This package's code. The hull is as long and as wide as its source says; its shape, its houses and its gear are measured from photographs against that. No name, mark or logo is drawn. Its stern was not finished in the one photograph of it, and is drawn plain.",
    sizes: {
      "Hull length": { value: 140, source: "sohu-tianju", brief: "over everything", note: "130 metres is given as well, for the hull." },
      "Hull width": { value: 40, source: "sohu-tianju" },
      "Hull depth": { value: 9.6, source: "sohu-tianju" },
      "Deck width": { value: 52, source: "sohu-tianju" },
      Draught: { value: 4.5, source: "sohu-tianju", note: "Under way. Fully loaded it is 6.1 metres." },
    },
    more: {
      nameFrom: { value: "Its name is written with the Chinese characters for sky and for lifting.", source: "baird-tianju" },
    },
  },
];
