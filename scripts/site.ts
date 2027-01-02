// Builds the demo for GitHub Pages into ./site: the page inside the family's header, tabs and footer, the embed page, and the guides.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildDocsSite } from "@johnmorrisdotca/kazoku-ui/docs-site";
import { buildFamilyParts, copyFamilyCss } from "@johnmorrisdotca/kazoku-ui/family-style";
import { FAMILY_SCRIPT, familyFooter, familyHead, familyHeader, familyMore, familyTabPages, familyUnreviewed, withFamilyTabs } from "@johnmorrisdotca/kazoku-ui/family-template";
import { pageCreditsHtml } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { build } from "esbuild";
import { VIEW_NAMES } from "../demo/code.ts";
import { CREDITS, lengthLabel, lengthOf, REPO, SIDE_SCALE, TEXTS, WORDS } from "../demo/words.ts";
import { SHIPS } from "../src/index.ts";
import { publishThumbnails, thumbnailHead } from "./family-thumbnail.mjs";

const ID = "fune-ships";
const root = resolve(import.meta.dirname, "..");
const at = (...parts: string[]): string => join(root, ...parts);
const read = (path: string): string => readFileSync(at(path), "utf8");
const pkg = JSON.parse(read("package.json"));
const escaped = (text: string): string => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

rmSync(at("site"), { recursive: true, force: true });
mkdirSync(at("site"), { recursive: true });
for (const file of ["demo.css", "embed.css", "favicon.svg"]) cpSync(at("demo", file), at("site", file));
cpSync(at("demo/pictures"), at("site/pictures"), { recursive: true });
cpSync(at("dist/assets"), at("site/assets"), { recursive: true });
publishThumbnails(root, at("site"));

const longestFirst = [...SHIPS].sort((a, b) => lengthOf(b) - lengthOf(a));
const cards = longestFirst
  .map((ship) => `<button type="button" data-value="${ship.id}" aria-pressed="false"><img src="pictures/${ship.id}.webp" alt="" width="260" height="150" loading="lazy" /><span class="card-name">${escaped(ship.name)}</span><span class="card-length">${lengthLabel(ship)}</span></button>`)
  .join("");
const views = VIEW_NAMES.map((view) => `<button type="button" data-value="${view}" aria-pressed="${view === "whole"}" data-say="${view}">${WORDS.en[view]}</button>`).join("");
/** A picture's size in pixels, from the head of a WebP file. */
function sizeOf(file: string): { width: number; height: number } {
  const bytes = readFileSync(at(file));
  if (bytes.toString("latin1", 12, 16) !== "VP8X") throw new Error(`${file} is not the kind of WebP that scripts/ship-pictures.ts makes`);
  return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
}
const lineup = longestFirst
  .map((ship) => {
    const file = `pictures/${ship.id}.side.webp`;
    const { width, height } = sizeOf(`demo/${file}`);
    return `<li data-value="${ship.id}"><img src="${file}" alt="" width="${width}" height="${height}" loading="lazy" style="--wide: ${width / SIDE_SCALE}" /><div><strong>${escaped(ship.name)}</strong> <span>${lengthLabel(ship)}</span></div></li>`;
  })
  .join("");
const more = familyMore({ id: ID });

const head = familyHead({ id: ID, title: `${TEXTS.en.name}: ${TEXTS.en.what}`, description: TEXTS.en.description });
const page = withFamilyTabs(read("demo/index.html").replace("<!--tab:use-->", () => `<!--tab:more-->\n${more}\n<!--tab:use-->`), {
  id: ID,
  own: [
    { id: "line-up", en: WORDS.en.lineupTab, ja: WORDS.ja.lineupTab },
    { id: "sources", en: WORDS.en.sourcesTab, ja: WORDS.ja.sourcesTab },
  ],
  docs: "docs/index.html",
  paths: true,
})
  .replace("<!--family:head-->", () => `${head}\n    ${thumbnailHead(pkg)}`)
  .replace("<!--family:header-->", () => familyHeader({ id: ID, links: [{ href: "docs/", say: "guides", group: "resources" }], current: "index.html" }))
  .replace("<!--frame:credits-->", () => pageCreditsHtml(CREDITS, { href: `${REPO}/blob/main/NOTICE.md` }))
  .replace("<!--family:unreviewed-->", () => familyUnreviewed({ id: ID }))
  .replace("<!--family:footer-->", () => familyFooter({ id: ID, credits: CREDITS.en, creditsJa: CREDITS.ja }))
  .replace("<!--family:script-->", () => `<script>${FAMILY_SCRIPT}</script>`)
  .replace("{{CARDS}}", () => cards)
  .replace("{{VIEWS}}", () => views)
  .replace("{{LINEUP}}", () => lineup)
  .replaceAll("{{REPO}}", REPO);
writeFileSync(at("site/index.html"), page);
const publish = (path: string, html: string): void => {
  mkdirSync(at("site", path), { recursive: true });
  writeFileSync(at("site", path, "index.html"), html);
};
for (const { path, html } of familyTabPages(page)) publish(path, html);
for (const one of SHIPS) {
  const own = page
    .replace('<base href="./" />', '<base href="../" />')
    .replace("<title>", () => `<title>${escaped(one.name)} · `)
    .replace(/<meta property="og:title" content="/, (start) => `${start}${escaped(one.name)} · `);
  publish(one.id, own);
}
writeFileSync(at("site/embed.html"), read("demo/embed.html").replace("<!--frame:credits-->", () => pageCreditsHtml(CREDITS, { embed: true, href: REPO })));

await build({ entryPoints: [at("demo/demo.ts"), at("demo/embed.ts")], bundle: true, format: "esm", minify: true, outdir: at("site"), define: { __VERSION__: JSON.stringify(pkg.version) }, logLevel: "silent" });
await buildFamilyParts(at("site"), root);
copyFamilyCss(at("site"));
await buildDocsSite({ root, out: at("site"), log: () => undefined });
console.log("site built");
