import { blank, type ShipFacts } from "./types.ts";

const unknown = blank("No figure given by the sources used here.");

export const GONDOLA = {
  id: "gondola",
  kind: "boat",
  name: "Gondola",
  nameJa: "ゴンドラ",
  about: ["A Venetian rowing boat with a single oar resting in a curved rowlock.", "ベネチアの手こぎ舟です。曲がった櫂受けに1本の櫂をのせてこぎます。"],
  first: unknown,
  note: "The port side is 24 cm wider than the starboard side. The bow iron on this model has six teeth facing forward and one facing aft.",
  drawnFrom: "The length and the difference between the two sides follow the sources. The beam, draught, curve of the hull, seats and oar are judged by eye.",
  sizes: {
    "Hull length": { value: 10.84, source: "craftsmanship-gondola", note: "About 35.56 ft, converted to metres and rounded." },
    "Hull width": unknown,
    Draught: unknown,
  },
  more: {
    "Extra width to port (m)": { value: 0.24, source: "venice-gondola" },
  },
} as const satisfies ShipFacts;

const SAMPAN = {
  id: "sampan", kind: "boat", name: "Sampan", nameJa: "サンパン",
  about: ["A river boat with a woven roof, a low table and a sculling oar.", "編んだ屋根の下に低い卓があり、船尾の櫓でこぐ川舟です。"],
  first: unknown,
  note: "For comparison, the sampan from Dongting Lake measures 6.97 by 1.40 by 1.26 m. Those are the dimensions of that boat alone.",
  drawnFrom: "The hull, draught, woven canopy and fittings are judged by eye.",
  sizes: {"Hull length": unknown, "Hull width": unknown, Draught: unknown},
  more: { "Dongting Lake sampan (comparison)": { value: "6.97 × 1.40 × 1.26 m", source: "dongting-sampan" } },
} as const satisfies ShipFacts;

const TEA_BOAT = {
  id: "tea-boat", kind: "boat", name: "Tea boat", nameJa: "茶舟",
  about: ["A river pavilion with tea tables, lanterns and a roof that turns up at the corners.", "川に浮かぶあずまやです。茶卓と提灯があり、屋根の四隅が反り上がっています。"],
  first: unknown,
  note: "This tea boat is an original design. The open ends lead into a covered tea room.",
  drawnFrom: "The hull, draught, pavilion and furnishings are drawn by eye.",
  sizes: {"Hull length": unknown, "Hull width": unknown, Draught: unknown},
  more: {},
} as const satisfies ShipFacts;

export const WORKBOAT = {
  id: "electric-workboat", kind: "boat", name: "O’Chaud", nameJa: "オショー",
  about: ["An aluminium electric workboat with an outboard motor and a covered helm.", "船外機と屋根付きの操舵席を備えたアルミ製の電動作業船です。"],
  first: unknown,
  note: "O’Chaud has a 20 kW outboard and a 20 kWh battery.",
  drawnFrom: "The length, beam and draught follow the review. The hull shape, helm, cargo and motor are drawn by eye.",
  sizes: { "Hull length": { value: 5.8, source: "baird-ochaud" }, "Hull width": { value: 2.25, source: "baird-ochaud" }, Draught: { value: 0.39, source: "baird-ochaud" } },
  more: { "Hull material": { value: "Aluminium", source: "baird-ochaud" }, "Outboard (kW)": { value: 20, source: "baird-ochaud" }, "Battery (kWh)": { value: 20, source: "baird-ochaud" } },
} as const satisfies ShipFacts;

const FERRY = {
  id: "harbour-ferry", kind: "ferry", name: "Harbour ferry", nameJa: "港内フェリー",
  about: ["A green and yellow passenger ferry with covered benches and a forward wheelhouse.", "緑と黄色の旅客フェリーです。屋根の下に長椅子があり、船首側に操舵室があります。"],
  first: unknown,
  note: "This harbour ferry is an original design. The two wheelhouse doors open onto the side decks.",
  drawnFrom: "The hull, draught, wheelhouse, passenger deck and running gear are drawn by eye.",
  sizes: {"Hull length": unknown, "Hull width": unknown, Draught: unknown},
  more: {},
} as const satisfies ShipFacts;

const YACHT = {
  id: "sailing-yacht", kind: "boat", name: "Sailing yacht", nameJa: "セーリングヨット",
  about: ["A single-masted cruising yacht with a deep cockpit, two sails and a wheel over the rudder.", "深いコックピットに舵輪を備え、1本のマストに2枚の帆を張ったクルージングヨットです。"],
  first: unknown,
  note: "This is an original design for San Francisco Bay. The cockpit opens aft onto a low boarding step.",
  drawnFrom: "The hull, rig, keel and deck fittings are drawn in metres for this design. The waterline is set for the scene.",
  sizes: { "Hull length": unknown, "Hull width": unknown, Draught: unknown },
  more: {},
} as const satisfies ShipFacts;

export const BOATS = [GONDOLA, SAMPAN, TEA_BOAT, WORKBOAT, FERRY, YACHT] as const;
