// Fills what is left of the open decks. Everything a ship needs is drawn first; this then looks where bare teak lies under the open sky, and sets out loungers, parasols and tables there, with room to walk between them.
import type { Mesh, rng } from "./kit.ts";
import { loungers, tables, umbrella } from "./tops.ts";
import type { Mat } from "./materials.ts";

const CELL = 0.5;
export function furnish(m: Mesh, r: ReturnType<typeof rng>, o: { from: number; x0: number; x1: number; cloth?: Mat; shade?: readonly [Mat, Mat]; full?: number }) {
  if (!m.fine) return;
  const w = Math.ceil((o.x1 - o.x0) / CELL), d = Math.ceil(64 / CELL), top = new Float32Array(w * d).fill(-1), shut = new Uint8Array(w * d);
  const cell = (x: number, z: number) => { const [i, j] = [Math.floor((x - o.x0) / CELL), Math.floor((z + 32) / CELL)]; return i < 0 || j < 0 || i >= w || j >= d ? -1 : i * d + j; };
  // the points of every face, no further apart than a cell; `flat` keeps to the floors
  const walk = (flat: boolean, see: (x: number, y: number, z: number, wood: boolean) => void) => { for (const [mat, b] of m.buckets) { const wood = mat === "teak" || mat === "teak-pale"; if (flat && !wood) continue; for (let t = 0; t < b.i.length; t += 3) {
    const [a, e, f] = [b.i[t] * 3, b.i[t + 1] * 3, b.i[t + 2] * 3], p = b.p; if (Math.max(p[a + 1], p[e + 1], p[f + 1]) < o.from || (flat && b.n[a + 1] < 0.9)) continue;
    const long = Math.max(Math.hypot(p[e] - p[a], p[e + 1] - p[a + 1], p[e + 2] - p[a + 2]), Math.hypot(p[f] - p[a], p[f + 1] - p[a + 1], p[f + 2] - p[a + 2]), Math.hypot(p[f] - p[e], p[f + 1] - p[e + 1], p[f + 2] - p[e + 2])), n = Math.max(1, Math.ceil(long / (CELL * 0.8)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const [u, v] = [i / n, j / n], k = 1 - u - v; see(p[a] * k + p[e] * u + p[f] * v, p[a + 1] * k + p[e + 1] * u + p[f + 1] * v, p[a + 2] * k + p[e + 2] * u + p[f + 2] * v, wood); } } } };
  walk(true, (x, y, z) => { const c = cell(x, z); if (c >= 0 && y > top[c]) top[c] = y; });
  walk(false, (x, y, z, wood) => { const c = cell(x, z); if (c >= 0 && top[c] > 0 && y > top[c] + (wood ? 0.12 : 0.02) && y < top[c] + 2.5) shut[c] = 1; });
  /** The height of the floor when a whole patch is free, with a margin round it; otherwise nothing. */
  const free = (x0: number, x1: number, z0: number, z1: number, gap: number): number | null => { let y = -1; for (let x = x0 - gap; x <= x1 + gap + 0.01; x += CELL) for (let z = z0 - gap; z <= z1 + gap + 0.01; z += CELL) { const c = cell(x, z); if (c < 0 || top[c] < 0 || shut[c]) return null; if (y < 0) y = top[c]; else if (Math.abs(y - top[c]) > 0.06) return null; } return y; };
  const take = (x0: number, x1: number, z0: number, z1: number) => { for (let x = x0; x <= x1; x += CELL) for (let z = z0; z <= z1; z += CELL) { const c = cell(x, z); if (c >= 0) shut[c] = 1; } };
  const shade = o.shade ?? ["white", "blue"];
  // blocks of loungers side by side, two rows deep where they fit, then one; then tables in the corners that are left
  for (const [deep, len] of [[5, 9.5], [2.5, 7.6], [2.5, 3.8]] as const) for (let x = o.x0 + 1; x < o.x1 - len; x += 0.5) for (let z = 26; z > -26 - deep; z -= 0.5) {
    const y = free(x, x + len, z, z + deep, 0.75); if (y === null) continue;
    take(x - 0.4, x + len + 0.9, z - 0.9, z + deep + 0.9); if (r.chance(0.1)) continue;
    loungers(m, r, x, x + len, y, z, z + deep, z > 0 ? "z-" : "z+", o.cloth, o.full ?? 0.4); if (len > 4 && r.chance(0.5)) umbrella(m, x + len / 2, y, z + deep / 2, 1.5, ...shade);
  }
  for (let x = o.x0 + 1; x < o.x1 - 3; x += 1) for (let z = 26; z > -28; z -= 1) { const y = free(x, x + 2.4, z, z + 2.4, 0.7); if (y === null) continue; take(x - 1, x + 3.4, z - 1, z + 3.4); if (r.chance(0.7)) tables(m, r, x - 0.4, x + 2.8, y, z - 0.4, z + 2.8); }
}
