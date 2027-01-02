import { sides, sweep } from "./boat-kit.ts";
import type { MaterialName } from "./materials.ts";
import type { Plate, Vec3 } from "./pieces.ts";

export function shaft(material: MaterialName, [x, y, z]: Vec3, length: number, radius: number, count = 12): Plate {
  return sweep(material, sides.map((end) => Array.from({ length: count }, (_, i): Vec3 => {
    const a = 2 * Math.PI * i / count;
    return [x + end * length / 2, y + radius * Math.cos(a), z - radius * Math.sin(a)];
  })));
}

export function propeller([x, y, z]: Vec3, radius: number, fine: boolean): Plate[] {
  const blades = [shaft("gold-foil", [x, y, z], radius * 0.67, radius * 0.22, fine ? 16 : 8)];
  for (let i = 0; i < 3; i++) {
    const a = i * 2 * Math.PI / 3;
    const section = (r: number, width: number, pitch: number): Vec3[] => {
      const point = (u: number, v: number): Vec3 => {
        const across = u * width;
        return [
          x + radius * (across * pitch + v * 0.04),
          y + radius * (r * Math.cos(a) - across * Math.sin(a)),
          z + radius * (r * Math.sin(a) + across * Math.cos(a)),
        ];
      };
      return [point(-1, -1), point(-1, 1), point(1, 1), point(1, -1)];
    };
    blades.push(sweep("gold-foil", [
      section(0.16, 0.12, 0.7), section(0.53, 0.27, 0.5),
      section(0.86, 0.24, 0.32), section(1, 0.086, 0.23),
    ]));
  }
  return blades;
}
