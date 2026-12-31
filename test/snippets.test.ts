import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { type Choice, embedCode, importLines, readChoice, writeChoice } from "../demo/code.ts";
import { SHIP_IDS } from "../src/index.ts";

test.each(SHIP_IDS)("every tab has code for %s", (ship) => {
  const choice: Choice = { ship, detail: "near", view: "whole", night: true };
  for (const kind of ["module", "react", "vue", "svelte", "angular"]) {
    const code = embedCode(kind, choice, 480, "0.1.0");
    expect(code, kind).toContain(`loadShip("${ship}", { url, lights: true })`);
    expect(code, kind).not.toMatch(/undefined|NaN|\$\{/);
  }
  expect(importLines(choice)).toContain(`assets/${ship}.glb?url`);
  expect(embedCode("html", choice, 480, "0.1.0")).toContain(`loadShip("${ship}", { lights: true })`);
});

test("the iframe opens the same ship in the same language, and an address reads back", () => {
  const choice: Choice = { ship: "titanic", detail: "far", view: "bow", night: true };
  expect(embedCode("iframe", choice, 640, "0", "ja")).toMatch(/embed\.html\?ship=titanic&amp;detail=far&amp;view=bow&amp;night=1&amp;lang=ja" title="RMS Titanic"\n {2}width="640" height="384"/);
  const query = new URLSearchParams();
  writeChoice(query, choice);
  expect(readChoice(query.toString(), "/fune-ships/titanic/")).toEqual(choice);
  expect(readChoice("?ship=bob", "/fune-ships/titanic/").ship).toBe("titanic");
  expect(readChoice("?ship=ark&view=moon&detail=far")).toEqual({ ship: "titanic", detail: "far", view: "whole", night: false });
  expect(readChoice("?ship=bob&detail=far").detail).toBe("near");
});

test("the examples are the code that the demo offers", () => {
  const choice: Choice = { ship: "titanic", detail: "near", view: "whole", night: false };
  const lines = (text: string) => text.split("\n").map((line) => line.trim()).join("\n");
  expect(lines(readFileSync("examples/cdn/index.html", "utf8"))).toContain(lines(embedCode("html", choice, 480, "0")));
  expect(lines(embedCode("module", choice, 480, "0"))).toContain(lines(readFileSync("examples/vite/ship.js", "utf8").trim()));
});
