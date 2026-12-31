import { expect, test } from "vitest";
import { choiceFrom } from "../demo/choice.ts";
import { address, snippet } from "../demo/snippets.ts";
import { SHIP_IDS } from "../src/index.ts";

test.each(SHIP_IDS)("every tab has code for %s", (ship) => {
  for (const kind of ["module", "react", "vue", "svelte", "angular"]) {
    const code = snippet(kind, { ship, detail: "near", view: "whole", night: true }, 480, "en");
    expect(code, kind).toContain(`loadShip('${ship}', { url, lights: true })`);
    expect(code, kind).not.toMatch(/undefined|NaN|\$\{/);
  }
});

test("the iframe opens the same ship in the same language, and an address reads back", () => {
  const choice = { ship: "titanic", detail: "far", view: "bow", night: true } as const;
  expect(snippet("iframe", choice, 640, "ja")).toMatch(/embed\.html\?ship=titanic&detail=far&view=bow&night=1&lang=ja" width="640" height="384"/);
  expect(choiceFrom(address(choice))).toEqual(choice);
  expect(choiceFrom("?ship=ark&view=moon&detail=far")).toEqual({ ship: "star-of-the-seas", detail: "far", view: "whole", night: false });
  expect(choiceFrom("?ship=bob&detail=far").detail).toBe("near");
});
