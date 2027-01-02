// Finds surfaces of two materials that lie in the same place and face the same way: a graphics card can't decide which of them to show, so they flicker.
import type { V3 } from "../src/liners/kit.ts";
import type { Buckets } from "../src/model/mesh.ts";
export interface Overlap { pair: string; area: number; at: readonly number[] }
export function overlaps(mesh: { buckets: Buckets }, gap = 0.03, small = false): Overlap[] {
  interface Tri { mat: string; q: number[]; n: V3; d: number; s: number }
  const tris: Tri[] = [], cells = new Map<string, Tri[]>(), found = new Map<string, Overlap>(), size = small ? 0.32 : 6;
  for (const [mat, b] of mesh.buckets) for (let i = 0; i < b.i.length; i += 3) {
    const q = [0, 1, 2].flatMap((k) => { const a = b.i[i + k] * 3; return [b.p[a], b.p[a + 1], b.p[a + 2]]; }), u = [q[3] - q[0], q[4] - q[1], q[5] - q[2]], v = [q[6] - q[0], q[7] - q[1], q[8] - q[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]); if (l < (small ? 1e-9 : 0.04)) continue;
    const m: V3 = [n[0] / l, n[1] / l, n[2] / l]; tris.push({ mat, q, n: m, d: m[0] * q[0] + m[1] * q[1] + m[2] * q[2], s: l / 2 });
  }
  const span = (t: Tri, k: number) => { const v = [t.q[k], t.q[k + 3], t.q[k + 6]]; return [Math.floor((Math.min(...v) - 0.05) / size), Math.floor((Math.max(...v) + 0.05) / size)]; };
  for (const t of tris) { const [x, y, z] = [span(t, 0), span(t, 1), span(t, 2)]; for (let i = x[0]; i <= x[1]; i++) for (let j = y[0]; j <= y[1]; j++) for (let k = z[0]; k <= z[1]; k++) { const key = `${i},${j},${k}`, c = cells.get(key); if (c) c.push(t); else cells.set(key, [t]); } }
  const inside = ({ q, n }: Tri, x: readonly number[]) => { for (let e = 0; e < 3; e++) { const i = e * 3, j = ((e + 1) % 3) * 3, a = [q[j] - q[i], q[j + 1] - q[i + 1], q[j + 2] - q[i + 2]], b = [x[0] - q[i], x[1] - q[i + 1], x[2] - q[i + 2]]; if ((a[1] * b[2] - a[2] * b[1]) * n[0] + (a[2] * b[0] - a[0] * b[2]) * n[1] + (a[0] * b[1] - a[1] * b[0]) * n[2] < (small ? 1e-12 : 1e-4)) return false; } return true; };
  const spots = [[1 / 3, 1 / 3, 1 / 3], [0.8, 0.1, 0.1], [0.1, 0.8, 0.1], [0.1, 0.1, 0.8]];
  for (const t of tris) for (const w of spots) {
    const x = [0, 1, 2].map((k) => w[0] * t.q[k] + w[1] * t.q[3 + k] + w[2] * t.q[6 + k]);
    for (const o of cells.get(x.map((v) => Math.floor(v / size)).join()) ?? []) {
      if (o === t || (!small && o.mat === t.mat) || o.s < t.s || o.n[0] * t.n[0] + o.n[1] * t.n[1] + o.n[2] * t.n[2] < 0.999 || Math.abs(o.n[0] * x[0] + o.n[1] * x[1] + o.n[2] * x[2] - o.d) > gap || !inside(o, x)) continue;
      const pair = [t.mat, o.mat].sort().join(" | "), key = `${pair} ${t.n.map(Math.round)}`, f = found.get(key) ?? { pair: key, area: 0, at: x.map((v) => Math.round(v * 10) / 10) }; f.area += t.s / 4; found.set(key, f); break;
    }
  }
  return [...found.values()].sort((a, b) => b.area - a.area);
}
