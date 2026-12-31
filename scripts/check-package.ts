// Packs the package the way it is published, installs it into an empty project and uses it there. `pnpm build` comes first.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), "fune-"));
const project = join(scratch, "project");
const run = (command: string, args: string[], cwd: string) => execFileSync(command, args, { cwd, encoding: "utf8", shell: process.platform === "win32" && command === "npm", stdio: ["ignore", "pipe", "inherit"] });
function need(ok: unknown, say: string) {
  if (!ok) throw new Error(say);
}

try {
  const about = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { name: string; files: string[]; exports: Record<string, string | Record<string, string>>; devDependencies: Record<string, string> };
  const [packed] = JSON.parse(run("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", scratch], root)) as { filename: string; size: number; files: { path: string }[] }[];
  const inside = packed.files.map(({ path }) => path);
  const strays = inside.filter((file) => !/^(dist\/|LICENSES\/|(README|NOTICE|CHANGELOG)\.md$|LICENSE$|package\.json$)/.test(file) || /\.(?:test|map)\.|(?<!\.d)\.ts$/.test(file));
  need(!strays.length, `The package holds what should not ship: ${strays.slice(0, 9).join(", ")}`);
  for (const entry of Object.values(about.exports).flatMap((one) => (typeof one === "string" ? [one] : Object.values(one))).filter((one) => !one.includes("*"))) need(inside.includes(entry.slice(2)), `package.json points at ${entry}, which is not in the package`);
  for (const name of about.files) need(inside.some((file) => file === name || file.startsWith(`${name}/`)), `package.json's files names ${name}, which is not in the package`);

  mkdirSync(project);
  writeFileSync(join(project, "package.json"), '{"name":"scratch","private":true,"type":"module"}');
  run("npm", ["install", "--no-audit", "--no-fund", "--silent", join(scratch, packed.filename), `three@${about.devDependencies.three}`], project);
  writeFileSync(
    join(project, "use.js"),
    `import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fileOf, hasFar, SHIP_IDS, shipOf } from ${JSON.stringify(about.name)};
import { liner } from ${JSON.stringify(`${about.name}/liners`)};
import { meshOf, piecesOf } from ${JSON.stringify(`${about.name}/pieces`)};
import { assetUrl } from ${JSON.stringify(`${about.name}/three`)};
for (const id of SHIP_IDS)
  for (const detail of hasFar(id) ? ["near", "far"] : ["near"]) {
    const file = fileURLToPath(import.meta.resolve(${JSON.stringify(`${about.name}/assets/`)} + fileOf(id, detail)));
    if (readFileSync(file).toString("latin1", 0, 4) !== "glTF" || assetUrl(id, detail) !== new URL("file://" + file).href) throw new Error(file);
  }
if (shipOf("titanic").sizes.Draught.value !== 10.54 || !meshOf(piecesOf("bob")).size || !liner("msc-euribia", "coarse").triangles) throw new Error("the ships");
`,
  );
  run(process.execPath, ["use.js"], project);
  console.log(`ok   ${packed.filename}: ${packed.files.length} files, ${(packed.size / 1024).toFixed(0)} kB, installs and works`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
