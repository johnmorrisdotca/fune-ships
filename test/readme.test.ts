import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { lintReadme, readInputs } from "../scripts/readme-lint.mjs";
import { SHIPS } from "../src/index.ts";

describe("the README's table of ships", () => {
  it("has every ship with its length, in the order of the catalogue", () => {
    const rows = [...readFileSync("README.md", "utf8").matchAll(/^\| `([a-z0-9-]+)` \| (?:([\d.]+) m|—)/gm)].map(([, id, length]) => [id, length ? Number(length) : null]);
    expect(rows).toEqual(SHIPS.map(({ id, sizes }) => [id, sizes["Hull length"].value]));
  });
});

describe("the README keeps the family's standard", () => {
  it("has no fault", () => {
    // The headings are "English / 日本語"; the standard's section names are matched on the English half.
    const inputs = readInputs(".");
    // The family's table is written by kazoku-ui, with its own cards and numbers, and `kazoku-family-readme --check` looks after it.
    const own = inputs.readme.replace(/(<!-- family:start[^>]*-->)[\s\S]*?(<!-- family:end -->)/, "$1\n$2");
    const readme = own.replace(/^(#{2,6} .+?) \/ [^\n]*[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}][^\n]*$/gmu, "$1");
    expect(lintReadme({ ...inputs, readme })).toEqual([]);
  });
});
