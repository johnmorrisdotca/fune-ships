// Every source a figure may name. `read` is how it was read: "direct" means the page itself, "search" that only a search engine's quote of it could be read, and "cited" that it is known through another source.

/**
 * A page or a book that a figure is from.
 *
 * @example
 * ```ts
 * import { type Source, SOURCES } from "@johnmorrisdotca/fune-ships";
 *
 * const source: Source = SOURCES["wikipedia-asds"];
 * console.log(source.publisher, source.url);
 * ```
 */
export interface Source {
  title: string;
  publisher: string;
  url: string;
  /** The date on the source, or the day it was read. */
  date?: string;
  read: "direct" | "search" | "cited";
  licence?: string;
}

/**
 * Every page and book that a figure may name, by its id.
 *
 * @example
 * ```ts
 * import { shipOf, SOURCES } from "@johnmorrisdotca/fune-ships";
 *
 * const { source } = shipOf("titanic").sizes["Hull length"];
 * if (source) console.log(SOURCES[source].title);
 * ```
 */
export const SOURCES = {
  "dongting-sampan": { title: "Sampan", publisher: "The Mariners’ Museum and Park", url: "https://iscc.marinersmuseum.org/watercraft/sampan/", read: "cited" },
  "baird-ochaud": { title: "Vessel review: O’Chaud", publisher: "Baird Maritime", url: "https://www.bairdmaritime.com/work-boat-world/other-workboats/vessel-review-ochaud-compact-agile-electric-workboat-to-serve-frances-la-rochelle-port", read: "cited" },
  "craftsmanship-gondola": { title: "The gondola", publisher: "Craftsmanship", url: "https://craftsmanship.net/?p=36127", read: "cited" },
  "venice-gondola": { title: "Gondola Venice", publisher: "In Venice Today", url: "https://www.invenicetoday.com/en/curiosity/gondola/Gondola-Venice.htm", read: "cited" },
  "baird-interstellar-return": { title: "Vessel review: Interstellar Return", publisher: "Baird Maritime", url: "https://www.bairdmaritime.com/work-boat-world/other-workboats/vessel-review-interstellar-return-rocket-recovery-barge-to-support-chinas-commercial-spaceflight-sector", date: "2026-12-23", read: "direct" },
  "baird-tianju": { title: "Chinese yard launches self-propelled rocket recovery vessel", publisher: "Baird Maritime", url: "https://www.bairdmaritime.com/work-boat-world/other-workboats/tianju-rocket-recovery-vessel-launch", date: "2026-12-24", read: "direct" },
  "cenap-starship-barge": { title: "Starship Barge identified ahead of Starbase to KSC transports (a copy of NASASpaceflight's article)", publisher: "CENAP", url: "https://www.hjkc.de/_blog/26618-raumfahrt-starship-barge-identified-ahead-of-starbase-to-ksc-transports/", date: "2026-12-24", read: "direct" },
  "china-in-space-linghangzhe": { title: "Long March 10 Series Booster Recovery Ship Delivered To Launch Vehicle Academy", publisher: "China in Space", url: "https://www.china-in-space.com/p/long-march-10-series-booster-recovery", date: "2026-12-23", read: "direct" },
  "chinadaily-sea-catch": { title: "Nation nails reusable rocket landing in stunning sea catch", publisher: "China Daily", url: "https://global.chinadaily.com.cn/a/202607/11/WS6a512adea310986e2b464b1e.html", date: "2026-12-23", read: "direct" },
  "marad-liberty-star": { title: "NASA, Maritime Administration Announce New Home For Liberty Star", publisher: "NASA, PR Newswire", url: "https://prnewswire.com/news-releases/nasa-maritime-administration-announce-new-home-for-liberty-star-166914416.html", date: "2026-12-24", read: "direct" },
  "marinelink-oceanus": { title: "Oceanus (the barge in the register of ships: 400 by 105 feet)", publisher: "MarineLink", url: "https://intelligence.marinelink.com/vessels/vessel/oceanus-301640", date: "2026-12-24", read: "direct" },
  "mcdonough-barges": { title: "Ocean barges (the owner's list: MARMAC 302 to 304, 300 by 100 feet and 19 feet 9 inches; read only through a search engine's quote)", publisher: "McDonough Marine Service", url: "https://www.mcdonoughmarine.com/ocean-barges.html", date: "2026-12-23", read: "search" },
  "mersey-1912": { title: "Loss of the Steamship Titanic: report of a formal investigation, as conducted by the British government", publisher: "Wreck Commissioner's Court", url: "https://archive.org/details/losssteamshipti00titgoog", date: "1912-07-30", read: "direct", licence: "Public domain" },
  "nasa-srb-ships": { title: "NASA Facts: Space Shuttle Solid Rocket Booster Retrieval Ships", publisher: "NASA Kennedy Space Center", url: "https://www3.nasa.gov/centers/kennedy/pdf/167446main_SRBships06.pdf", date: "2026-12-24", read: "direct" },
  "nasa-srb-ships-drawings": { title: "SRB Retrieval Ships: Recordation Drawings", publisher: "NASA", url: "https://www.nasa.gov/srb-retrieval-ships-recordation/recordation-drawings/", date: "2026-12-24", read: "direct" },
  "orbital-radar-return-on-investment": { title: "Return On Investment", publisher: "Orbital Radar", url: "https://orbitalradar.com/recovery-fleet/return-on-investment", date: "2026-12-24", read: "direct" },
  "orbital-radar-youll-thank-me-later": { title: "You'll Thank Me Later (Marmac 31)", publisher: "Orbital Radar", url: "https://orbitalradar.com/recovery-fleet/you-ll-thank-me-later", date: "2026-12-24", read: "direct" },
  "robert-allan-harvey-stone": { title: "Multi-Purpose Field Support Vessel Delivered to Harvey Gulf for the Shell Stones Offshore Field: The RAmpage 6500-ZH Harvey Stone", publisher: "Robert Allan Ltd.", url: "https://ral.ca/?p=4506", date: "2026-12-24", read: "direct" },
  "satnews-return-on-investment": { title: "Rocket Lab reveals ocean platform for Neutron rocket landings at sea (the maker's announcement)", publisher: "SatNews", url: "https://satnews.com/2025/03/01/rocket-lab-reveals-ocean-platform-for-neutron-rocket-landings-at-sea/", date: "2026-12-24", read: "direct" },
  "shipbuilder-1911": { title: "The Shipbuilder, special number: The White Star Liners Olympic and Titanic", publisher: "The Shipbuilder", url: "https://archive.org/details/the_shipbuilder_special_numbers_images_201909", date: "1911-06", read: "direct", licence: "Public domain" },
  "sohu-tianju": { title: "A 26,000-ton rocket recovery ship is launched (in Chinese)", publisher: "Sohu", url: "https://www.sohu.com/a/1107359465_122745283", date: "2026-12-24", read: "direct" },
  "space-offshore-asog": { title: "A Shortfall of Gravitas", publisher: "Space Offshore", url: "https://space-offshore.com/a-shortfall-of-gravitas", date: "2026-12-23", read: "direct" },
  "space-offshore-bob": { title: "Bob", publisher: "Space Offshore", url: "https://space-offshore.com/bob", date: "2026-12-23", read: "direct" },
  "space-offshore-doug": { title: "Doug", publisher: "Space Offshore", url: "https://space-offshore.com/doug", date: "2026-12-23", read: "direct" },
  "space-offshore-harvey-stone": { title: "Harvey Stone", publisher: "Space Offshore", url: "https://space-offshore.com/blue-origin/harvey-stone", date: "2026-12-24", read: "direct" },
  "space-offshore-jrti": { title: "Just Read the Instructions", publisher: "Space Offshore", url: "https://space-offshore.com/just-read-the-instructions", date: "2026-12-23", read: "direct" },
  "space-offshore-megan": { title: "Megan", publisher: "Space Offshore", url: "https://space-offshore.com/megan/", date: "2026-12-24", read: "direct" },
  "space-offshore-ms-chief": { title: "Ms. Chief", publisher: "Space Offshore", url: "https://space-offshore.com/ms-chief/", date: "2026-12-24", read: "direct" },
  "space-offshore-ms-tree": { title: "Ms. Tree", publisher: "Space Offshore", url: "https://space-offshore.com/ms-tree/", date: "2026-12-24", read: "direct" },
  "space-offshore-ocisly": { title: "Of Course I Still Love You", publisher: "Space Offshore", url: "https://space-offshore.com/of-course-i-still-love-you", date: "2026-12-23", read: "direct" },
  "space-offshore-shannon": { title: "Shannon", publisher: "Space Offshore", url: "https://space-offshore.com/shannon/", date: "2026-12-24", read: "direct" },
  "wikipedia-asds": { title: "Autonomous spaceport drone ship", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Autonomous_spaceport_drone_ship", date: "2026-11-02", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-carnival-jubilee": { title: "Carnival Jubilee", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Carnival_Jubilee", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-carnival-panorama": { title: "Carnival Panorama", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Carnival_Panorama", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-discovery-princess": { title: "Discovery Princess", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Discovery_Princess", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-fairing-recovery": { title: "SpaceX fairing recovery program", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/SpaceX_fairing_recovery_program", date: "2026-12-24", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-freedom-star": { title: "MV Freedom Star", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/MV_Freedom_Star", date: "2026-12-24", read: "direct" },
  "wikipedia-gabriella": { title: "MS Gabriella", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/MS_Gabriella", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-icon-class": { title: "Icon-class cruise ship", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Icon-class_cruise_ship", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-icon-of-the-seas": { title: "Icon of the Seas", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Icon_of_the_Seas", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-legend-of-the-seas": { title: "Legend of the Seas (2026)", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Legend_of_the_Seas_(2026)", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-lpv-1": { title: "Jacklyn (LPV1)", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Jacklyn_(LPV1)", date: "2026-12-23", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-msc-euribia": { title: "MSC Euribia", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/MSC_Euribia", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-mv-megan": { title: "MV Megan", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/MV_Megan", date: "2026-12-23", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-mv-shannon": { title: "MV Shannon", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/MV_Shannon", date: "2026-12-23", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-nasa-recovery-ship": { title: "NASA recovery ship", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/NASA_recovery_ship", date: "2026-12-24", read: "direct" },
  "wikipedia-norwegian-aqua": { title: "Norwegian Aqua", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Norwegian_Aqua", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-norwegian-bliss": { title: "Norwegian Bliss", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Norwegian_Bliss", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-norwegian-encore": { title: "Norwegian Encore", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Norwegian_Encore", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-star-of-the-seas": { title: "Star of the Seas", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Star_of_the_Seas", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-star-princess": { title: "Star Princess (2024)", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Star_Princess_(2024)", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-titanic": { title: "Titanic", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Titanic", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-utopia-of-the-seas": { title: "Utopia of the Seas", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/Utopia_of_the_Seas", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
  "wikipedia-world-class": { title: "World-class cruise ship", publisher: "Wikipedia", url: "https://en.wikipedia.org/wiki/World-class_cruise_ship", date: "2026-12-31", read: "direct", licence: "CC BY-SA 4.0" },
} as const satisfies Readonly<Record<string, Source>>;
/**
 * The id of a source in `SOURCES`.
 *
 * @example
 * ```ts
 * import { SOURCES, type SourceId } from "@johnmorrisdotca/fune-ships";
 *
 * const id: SourceId = "wikipedia-asds";
 * console.log(SOURCES[id].title);
 * ```
 */
export type SourceId = keyof typeof SOURCES;
