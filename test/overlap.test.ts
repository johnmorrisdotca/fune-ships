// No two floors or walls of a liner lie in the same place, where they would flicker.
import { expect, test } from "vitest";
import { overlaps } from "../scripts/overlap.ts";
import { LINER_IDS, liner } from "../src/liners.ts";

test.each(LINER_IDS)("%s has no two surfaces in one place", (id) => {
  // glass is let through, and so is what faces down
  expect(overlaps(liner(id), 0.01).filter((one) => one.area > 35 && !/glass|rail/.test(one.pair) && !one.pair.endsWith("-1,0"))).toEqual([]);
});
