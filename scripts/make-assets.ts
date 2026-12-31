// Writes every ship's models into dist/assets, packed, a few ships at a time. `pnpm build` runs it. Name ships to write only those: node scripts/make-assets.ts titanic
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { type Detail, fileOf, hasFar, isShipId, SHIP_IDS } from "../src/ships.ts";
import { modelOf } from "./models.ts";
import { packModel } from "./pack-models.ts";

const out = new URL("../dist/assets/", import.meta.url);
const named = process.argv.slice(2).filter(isShipId);
mkdirSync(out, { recursive: true });
if (named.length)
  for (const id of named)
    for (const detail of (hasFar(id) ? ["near", "far"] : ["near"]) as Detail[]) {
      const bytes = await packModel(await modelOf(id, detail));
      writeFileSync(new URL(fileOf(id, detail), out), bytes);
      console.log(`${fileOf(id, detail)}  ${(bytes.length / 1024).toFixed(0)} KB`);
    }
else {
  const groups = Math.min(4, availableParallelism());
  const work = Array.from({ length: groups }, (_, group) => SHIP_IDS.filter((_, i) => i % groups === group));
  const codes = await Promise.all(work.map((ids) => new Promise((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), ...ids], { stdio: "inherit" }).on("close", done))));
  if (codes.some((code) => code !== 0)) process.exit(1);
}
