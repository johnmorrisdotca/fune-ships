// Draws the demo's small pictures from the models: demo/pictures/<id>.webp for the cards and <id>.side.webp, at one scale, for the line-up.
// `pnpm pictures:ships`, after a ship has been added or changed; `node scripts/ship-pictures.ts titanic bob` draws only those.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { acquireBrowserLock, SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing";
import { chromium } from "@playwright/test";
import { build } from "esbuild";
import { SIDE_SCALE } from "../demo/words.ts";
import { SHIP_IDS } from "../src/index.ts";
import type { PictureOptions } from "./ship-pictures-page.ts";

const root = resolve(import.meta.dirname, "..");
const asked = process.argv.slice(2);
const ids = asked.length ? SHIP_IDS.filter((id) => asked.includes(id)) : SHIP_IDS;
const { outputFiles } = await build({ entryPoints: [resolve(root, "scripts/ship-pictures-page.ts")], bundle: true, format: "esm", write: false, logLevel: "error" });
const lock = await acquireBrowserLock();
const browser = await chromium.launch({ args: [...SOFTWARE_GL_ARGS] });

type Draw = (id: string, options: PictureOptions) => Promise<{ url: string; width: number; height: number }>;
try {
  const page = await browser.newPage();
  await page.route("**/*", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.startsWith("/assets/")) return route.fulfill({ body: readFileSync(resolve(root, `dist${pathname}`)), contentType: "model/gltf-binary" });
    return route.fulfill({ body: "<!doctype html><title>Ships</title>", contentType: "text/html" });
  });
  await page.goto("http://ships.test/");
  await page.addScriptTag({ type: "module", content: outputFiles[0].text });
  await page.waitForFunction(() => "drawShip" in window);
  const picture = async (id: string, file: string, options: PictureOptions): Promise<string> => {
    const { url, width, height } = await page.evaluate(([one, how]) => (window as unknown as { drawShip: Draw }).drawShip(one, how), [id, options] as const);
    const bytes = Buffer.from(url.split(",")[1], "base64");
    writeFileSync(resolve(root, "demo/pictures", file), bytes);
    return `${width}×${height}, ${(bytes.length / 1024).toFixed(1)} KB`;
  };
  mkdirSync(resolve(root, "demo/pictures"), { recursive: true });
  for (const id of ids) {
    const card = await picture(id, `${id}.webp`, { turn: 38, over: 16, box: [260, 150] });
    const side = await picture(id, `${id}.side.webp`, { turn: 0, over: 0, scale: SIDE_SCALE, quality: 0.74 });
    console.log(`${id}: card ${card}; side ${side}`);
  }
} finally {
  await browser.close();
  lock.release();
}
