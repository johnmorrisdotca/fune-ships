// RMS Titanic. Her sizes are from the British inquiry's report of 1912 and the builders' plans as The Shipbuilder printed them in June 1911; what neither gives is from her own article.
import type { ShipFacts } from "./types.ts";

export const TITANIC: readonly ShipFacts[] = [
  {
    id: "titanic",
    kind: "liner",
    name: "RMS Titanic",
    nameJa: "タイタニック",
    about: ["The White Star liner that sank on her maiden voyage in April 1912.", "1912年4月、最初の航海で沈んだホワイト・スター・ラインの客船です。"],
    first: { value: "1912-04-10", source: "mersey-1912", brief: "maiden voyage" },
    note: "The White Star liner that struck an iceberg on her maiden voyage and sank on 15 April 1912. Her hull, decks, funnels, boats and portholes are measured from the builders' plans printed in 1911; her colours and her smallest fittings are judged by eye from photographs and a painting of the time. No name, flag or emblem is drawn.",
    drawnFrom: "This package's code, measured from the builders' plans in The Shipbuilder of June 1911: the hull from the outlines of its decks, and every porthole, funnel and boat where the profile has it. Colours and small fittings are judged by eye from photographs of 1910 to 1912. No name, flag or emblem is drawn.",
    sizes: {
      "Hull length": { value: 269.06, source: "mersey-1912", note: "882 ft 9 in." },
      "Hull width": { value: 28.19, source: "mersey-1912", note: "92 ft 6 in." },
      "Widest point": { value: 28.65, source: "shipbuilder-1911", note: "94 ft, over the boat and promenade decks. The ends of the bridge are drawn standing out a little farther." },
      Draught: { value: 10.54, source: "mersey-1912", note: "34 ft 7 in, loaded." },
    },
    more: {
      launched: { value: "1911-05-31", source: "wikipedia-titanic" },
      lost: { value: "1912-04-15", source: "mersey-1912" },
      grossTonnage: { value: 46328, source: "mersey-1912", note: "Her article gives 46,329." },
      funnelTops: { value: 53.3, source: "wikipedia-titanic", note: "In metres over the keel: 175 ft." },
      lifeboats: { value: 20, source: "mersey-1912", note: "Fourteen lifeboats, two cutters and four folding boats." },
      centreScrewBlades: { value: 3, source: "wikipedia-titanic", note: "The Shipbuilder of 1911 describes four blades. Three are drawn." },
    },
  },
];
