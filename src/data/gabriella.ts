// The ferry Gabriella. Her model is not this package's own: it is an adapted work under CC BY 4.0, and `CREDITS` in credits.ts names its maker.
import { blank, type ShipFacts } from "./types.ts";

export const GABRIELLA: readonly ShipFacts[] = [
  {
    id: "gabriella",
    kind: "ferry",
    name: "Gabriella",
    nameJa: "ガブリエラ",
    about: ["A cruise ferry of the Baltic Sea, with cabins above and cars below.", "上に客室、下に車を積む、バルト海のクルーズフェリーです。"],
    first: { value: "1992-05-19", source: "wikipedia-gabriella", brief: "first voyage", note: "As Frans Suell." },
    note: "Named Frans Suell until 1994 and Silja Scandinavia until 1997. Shown in the colours of 2016, without the line's name, emblem or wave lines.",
    drawnFrom: "\"Viking Line M/S Gabriella (1992)(2016)\" by FHA_studios, CC BY 4.0, changed: fewer triangles, no names, emblem or wave lines, and set to the length its source gives.",
    sizes: {
      "Hull length": { value: 171.2, source: "wikipedia-gabriella" },
      "Hull width": { value: 27.6, source: "wikipedia-gabriella" },
      Height: blank("No source read here gives it."),
      Draught: { value: 6.4, source: "wikipedia-gabriella" },
    },
    more: {
      launched: { value: "1991-01-23", source: "wikipedia-gabriella" },
      builder: { value: "Brodosplit, Split", source: "wikipedia-gabriella" },
      grossTonnage: { value: 35492, source: "wikipedia-gabriella" },
      decks: { value: 12, source: "wikipedia-gabriella" },
      passengers: { value: 2420, source: "wikipedia-gabriella" },
    },
  },
];
