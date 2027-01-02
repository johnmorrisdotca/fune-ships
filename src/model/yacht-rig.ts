import { join, round, sides, skin, type Triangle } from "./boat-kit.ts";
import { type Piece, strut, type Vec3 } from "./pieces.ts";
import { deck } from "./yacht-hull.ts";

const mast = 0.35, head = 17.05, boom = 4.49;

// Each panel follows the same camber. Its neighbours share the seam,
// including both faces of the cloth and the narrow edge round the sail.
function sail(parts: Piece[], main: boolean, fine: boolean) {
  const count = fine ? 12 : 5, levels = main ? 10 : 8;
  const cloth: Triangle[] = [], seams: Triangle[] = [];
  const point = (u: number, t: number, side: number): Vec3 => {
    const height = main ? boom + 0.11 : deck + 0.54;
    const luff = main ? mast - 0.105 : 5.47 - 4.98 * t;
    const leech = main ? -4.39 + 4.5 * t - 0.35 * Math.sin(Math.PI * t) : 1.02 - 0.39 * t;
    const x = luff + u * (leech - luff);
    const y = height + t * ((main ? head - 0.24 : head - 0.66) - height)
      + (main ? 0.11 : 0.86) * u * (1 - t);
    const draft = (main ? 0.59 : 0.64) * Math.sin(u * Math.PI) * (1 - t) ** 0.74;
    const z = (main ? 0.13 : 0.21) * u * (1 - t) + draft + side * 0.008;
    return [x, y, z];
  };
  const rows = [0];
  for (let j = 1; j <= levels; j++) {
    const t = j / levels;
    if (fine) rows.push(t - 0.0035);
    rows.push(t);
  }
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1], b = rows[j];
    for (let i = 0; i < count; i++) {
      const u = i / count, v = (i + 1) / count;
      const panel = fine && (j % 2 === 0 || i === 0 || i === count - 1) ? seams : cloth;
      for (const side of sides) {
        const corners = [point(u, a, side), point(v, a, side), point(v, b, side), point(u, b, side)] as const;
        if ((side < 0) === main) join(panel, ...corners);
        else join(panel, corners[3], corners[2], corners[1], corners[0]);
      }
      if (j === 1) join(seams, point(u, a, -1), point(v, a, -1), point(v, a, 1), point(u, a, 1));
      if (j === rows.length - 1) join(seams, point(u, b, 1), point(v, b, 1), point(v, b, -1), point(u, b, -1));
    }
    for (const u of [0, 1]) {
      const start = u === 0 ? -1 : 1;
      join(seams, point(u, a, start), point(u, a, -start), point(u, b, -start), point(u, b, start));
    }
  }
  parts.push(skin("sail-white", cloth), skin("sail-seam", seams));
}

export function rig(parts: Piece[], fine: boolean) {
  parts.push(
    round("steel", [mast, (head + deck) / 2 + 0.008, 0], 0.091, head - deck - 0.016, fine ? 16 : 8),
    round("dark", [mast, deck + 0.086, 0], 0.154, 0.18),
    round("stern-light", [mast, head + 0.075, 0], 0.06, 0.15),
    strut("engine-pale", [mast, boom, 0], [-4.51, boom + 0.12, 0.125], 0.085, 0.09),
    strut("steel", [mast, head, 0], [-5.68, deck + 0.33, 0], 0.008, 0.008),
    strut("steel", [mast, head - 0.51, 0], [5.53, deck + 0.42, 0], 0.012, 0.012),
    strut("dark", [mast, boom, 0], [-0.88, deck + 0.86, 0], 0.012, 0.012),
  );
  for (const s of sides) {
    const foot: Vec3 = [mast - 0.3, deck + 0.06, s * 1.63];
    let last = foot;
    for (const [y, width] of [[8.1, 1.32], [12.7, 0.93]]) {
      const end: Vec3 = [mast - 0.13, y, s * width];
      parts.push(strut("engine-pale", [mast, y - 0.14, 0], end, 0.066, 0.062));
      parts.push(strut("steel", last, end, 0.009, 0.009));
      last = end;
    }
    parts.push(strut("steel", last, [mast, head - 0.3, 0], 0.009, 0.009));
    parts.push(strut("steel", [mast + 0.07, 8.14, 0], [mast + 0.23, deck + 0.08, 1.55 * s], 0.008, 0.008));
    const block: Vec3 = [-1.9, deck + 0.18, s * 1.47];
    parts.push(strut("boat-cloth", [1.02, deck + 1.4, 0.21], block, 0.008, 0.008));
    parts.push(strut("boat-cloth", block, [-2.06, 3.41, s * 0.945], 0.008, 0.008));
    parts.push(round("engine-metal", block, 0.054, 0.083, 8));
    parts.push(strut("ivory", [-4.34, boom + 0.11, 0.12], [-3.97, deck + 0.08, s * 0.89], 0.007, 0.007));
  }
  sail(parts, true, fine);
  sail(parts, false, fine);
}
