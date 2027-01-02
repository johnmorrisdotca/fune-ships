// Ships for three.js: one call brings a ship in, ready to stand in a scene.
import { Box3, type BufferGeometry, Group, type Material, type Mesh, type MeshStandardMaterial } from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MATERIALS } from "./model/materials.ts";
import { type Detail, fileOf, isBoatId, type ShipId, waterOf } from "./ships.ts";

/**
 * How a ship is brought in. Every option can be left out.
 *
 * @example
 * ```ts no-run
 * import { loadShip, type ShipOptions } from "@johnmorrisdotca/fune-ships/three";
 *
 * const options: ShipOptions = { detail: "far", shadows: false };
 * const ship = await loadShip("titanic", options);
 * console.log(ship.bounds.max.x);
 * ```
 */
export interface ShipOptions {
  /** near: everything, to look at from close by. far: a light model for the distance. Left out: near. */
  detail?: Detail;
  /** The model's own address, for a bundler that hands out one for each file. Left out: the file's name in the folder that `setAssetBase` names. */
  url?: string;
  /** Whether the ship's lights are on. Left out: off. */
  lights?: boolean;
  /** Whether it throws and takes shadows. Left out: true. */
  shadows?: boolean;
}

/**
 * A ship in a scene.
 *
 * @example
 * ```ts no-run
 * import { loadShip, type ShipModel } from "@johnmorrisdotca/fune-ships/three";
 *
 * const ship: ShipModel = await loadShip("bob");
 * ship.root.position.y = -ship.water;
 * ship.setLights(true);
 * ship.dispose();
 * ```
 */
export interface ShipModel {
  id: ShipId;
  detail: Detail;
  /** Put this into the scene. The keel is at y = 0, the middle of the ship at x = 0, the bow towards +x and starboard towards +z, in metres. */
  root: Group;
  /** The box that the ship fills, in the root's own space. */
  bounds: Box3;
  /** Metres from the keel to the water: `root.position.y = sea - ship.water` floats it. */
  water: number;
  /** Turns the ship's windows, lamps and pools on or off, for the night. */
  setLights: (on: boolean) => void;
  /** Takes the ship out of its scene and frees what it holds. */
  dispose: () => void;
}

let base: string | null = null;
/**
 * Says where the package's `assets` folder is served from. Left alone, it is next to the package's own files.
 *
 * @param url - the folder's address, with or without a slash at its end
 * @example
 * ```ts
 * import { assetUrl, setAssetBase } from "@johnmorrisdotca/fune-ships/three";
 *
 * setAssetBase("/ships");
 * console.log(assetUrl("titanic")); // /ships/titanic.glb
 * ```
 */
export function setAssetBase(url: string): void {
  base = url.endsWith("/") ? url : `${url}/`;
}
/**
 * The address of a ship's model.
 *
 * @param id - the ship's id
 * @param detail - `near` when left out
 * @returns the address that `loadShip` reads when it is given no `url`
 * @example
 * ```ts
 * import { assetUrl } from "@johnmorrisdotca/fune-ships/three";
 *
 * console.log(assetUrl("titanic", "far").endsWith("titanic.far.glb")); // true
 * ```
 */
export const assetUrl = (id: ShipId, detail: Detail = "near"): string => `${base ?? new URL("./assets/", import.meta.url).href}${fileOf(id, detail)}`;

interface Glow {
  glow?: number;
  glowColor?: string;
}
const OFF = 0.05;
const ON = 0.65;

/**
 * Brings one ship in, ready to stand in a scene.
 *
 * @param id - the ship's id
 * @param options - the detail, the file's address, the lights and the shadows
 * @returns the ship, once its file has been read
 * @example
 * ```ts no-run
 * import { loadShip } from "@johnmorrisdotca/fune-ships/three";
 *
 * const ship = await loadShip("titanic");
 * ship.root.position.y = -ship.water; // the sea is at 0
 * console.log(ship.root.name);
 * ```
 */
export async function loadShip(id: ShipId, { detail = "near", url, lights = false, shadows = true }: ShipOptions = {}): Promise<ShipModel> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await loader.loadAsync(url ?? assetUrl(id, detail));
  const root = new Group();
  root.name = id;
  root.add(scene);
  const parts: Mesh<BufferGeometry, MeshStandardMaterial>[] = [];
  scene.traverse((one) => {
    if ((one as Mesh).isMesh) parts.push(one as Mesh<BufferGeometry, MeshStandardMaterial>);
  });
  for (const [order, part] of parts.entries()) {
    const { material } = part;
    part.castShadow = shadows && !material.transparent;
    part.receiveShadow = shadows;
    if (material.transparent) material.depthWrite = false;
    if (isBoatId(id)) continue;
    // painted lines lie a few centimetres over what they are painted on, so each material gets a depth of its own
    material.polygonOffset = true;
    material.polygonOffsetUnits = -2 * order;
  }
  const setLights = (on: boolean): void => {
    for (const { material } of parts) {
      const own = material.userData as Glow;
      const { glow, glowColor } = own.glow ? own : ((MATERIALS as Readonly<Record<string, Glow>>)[material.name] ?? {});
      if (!glow) continue;
      material.emissive.set(glowColor ?? "#ffffff");
      material.emissiveIntensity = glow * (on ? ON : OFF);
    }
  };
  setLights(lights);
  return {
    id,
    detail,
    root,
    bounds: new Box3().setFromObject(root),
    water: waterOf(id).height,
    setLights,
    dispose: () => {
      root.removeFromParent();
      for (const { geometry, material } of parts) {
        geometry.dispose();
        (material as Material).dispose();
      }
    },
  };
}
