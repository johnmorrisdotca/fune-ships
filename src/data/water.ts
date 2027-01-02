// How high the sea stands over each keel, so that a ship can be put into water. A sourced draught is used where there is one. The rest are judged from photographs, or from where the paint changes, and are only
// for a scene: they are not figures of the ship, and the ship's own data leaves its draught blank.

/** Metres from the keel to the water, for the ships whose draught no source read here gives. */
export const JUDGED_WATER: Readonly<Record<string, number>> = {
  "sailing-yacht": 1.86,
  sampan: 0.46,
  "tea-boat": 0.46,
  "harbour-ferry": 1.5,
  gondola: 0.37,
  ocisly: 3,
  jrti: 3,
  asog: 3,
  "jrti-2015": 3,
  jacklyn: 2.1,
  roi: 3.15,
  linghangzhe: 5,
  "xingji-guihang": 2.9,
  bob: 4.7,
  doug: 4.7,
  shannon: 2.6,
  megan: 2.6,
  "ms-tree": 2.1,
  "ms-chief": 2.1,
  "youll-thank-me-later": 1.8,
  "liberty-star": 2.7,
  "freedom-star": 2.7,
  "harvey-stone": 5.4,
  "msc-world-america": 8.9,
  "msc-euribia": 8.75,
  "carnival-jubilee": 8.8,
  "norwegian-aqua": 8.7,
  "star-princess": 8.6,
};
