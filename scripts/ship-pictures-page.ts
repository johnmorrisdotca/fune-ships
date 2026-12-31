// Runs in the browser that scripts/ship-pictures.ts opens: draws one ship on nothing, as the picture of its card or as its side view.
import { ACESFilmicToneMapping, Color, DirectionalLight, HemisphereLight, OrthographicCamera, PCFShadowMap, Scene, Vector3, WebGLRenderer } from "three";
import type { ShipId } from "../src/index.ts";
import { loadShip } from "../src/three.ts";

export interface PictureOptions {
  /** Degrees that the ship is turned from its side view, and degrees that the camera stands over it. */
  turn: number;
  over: number;
  /** Pixels for a metre, or the size of a box that the ship is fitted into. */
  scale?: number;
  box?: [width: number, height: number];
  /** A ground colour. Left out, the picture is clear round the ship. */
  ground?: string;
  /** Draws the hull below the water too. */
  keel?: boolean;
  quality?: number;
}

/** One picture as a data address, with its size in pixels. */
async function drawShip(id: ShipId, options: PictureOptions): Promise<{ url: string; width: number; height: number }> {
  const ship = await loadShip(id, { url: `/assets/${id}.glb` });
  const scene = new Scene();
  if (options.ground) scene.background = new Color(options.ground);
  const camera = new OrthographicCamera();
  const [turn, over] = [(options.turn * Math.PI) / 180, (options.over * Math.PI) / 180];
  camera.position.set(Math.sin(turn) * Math.cos(over), Math.sin(over), Math.cos(turn) * Math.cos(over)).multiplyScalar(2000);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const { min, max } = ship.bounds;
  const low = options.keel ? min.y : ship.water;
  const seen = { left: Number.POSITIVE_INFINITY, right: Number.NEGATIVE_INFINITY, top: Number.NEGATIVE_INFINITY, bottom: Number.POSITIVE_INFINITY };
  ship.root.updateMatrixWorld(true);
  const at = new Vector3();
  ship.root.traverse((part) => {
    const places = (part as { geometry?: { attributes: { position: { count: number } } } }).geometry?.attributes.position;
    if (!places) return;
    for (let i = 0; i < places.count; i++) {
      at.fromBufferAttribute(places as never, i).applyMatrix4(part.matrixWorld);
      at.y = Math.max(at.y, low);
      at.applyMatrix4(camera.matrixWorldInverse);
      seen.left = Math.min(seen.left, at.x);
      seen.right = Math.max(seen.right, at.x);
      seen.bottom = Math.min(seen.bottom, at.y);
      seen.top = Math.max(seen.top, at.y);
    }
  });
  const [wide, high] = [seen.right - seen.left, seen.top - seen.bottom];
  const [boxWide, boxHigh] = options.box ?? [0, 0];
  const scale = options.scale ?? Math.min(boxWide / wide, boxHigh / high) * 0.94;
  const width = options.box ? boxWide : Math.ceil(wide * scale) + 2;
  const height = options.box ? boxHigh : Math.ceil(high * scale) + 2;
  const [middle, centre] = [(seen.left + seen.right) / 2, (seen.top + seen.bottom) / 2];
  Object.assign(camera, { left: middle - width / 2 / scale, right: middle + width / 2 / scale, top: centre + height / 2 / scale, bottom: centre - height / 2 / scale, near: 1, far: 4000 });
  camera.updateProjectionMatrix();

  const long = max.x - min.x;
  const sun = new DirectionalLight("#fff3de", 3.3);
  sun.position.set(0.55, 0.75, 0.6).multiplyScalar(long);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -long * 0.6, right: long * 0.6, top: long * 0.5, bottom: -long * 0.5, near: 0.1, far: long * 3 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = long * 0.0004;
  scene.add(sun, new HemisphereLight("#e6f1fb", "#6f7f86", 2.2), ship.root);

  // drawn at three times the size and brought down, so that rails and masts stay whole
  const more = Math.min(3, 4096 / Math.max(width, height));
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setSize(Math.round(width * more), Math.round(height * more), false);
  if (!options.keel) {
    const { Plane } = await import("three");
    renderer.clippingPlanes = [new Plane(new Vector3(0, 1, 0), -ship.water)];
  }
  renderer.render(scene, camera);
  const picture = document.createElement("canvas");
  Object.assign(picture, { width, height });
  const paper = picture.getContext("2d") as CanvasRenderingContext2D;
  paper.imageSmoothingQuality = "high";
  paper.drawImage(renderer.domElement, 0, 0, width, height);
  ship.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  return { url: picture.toDataURL("image/webp", options.quality ?? 0.82), width, height };
}

Object.assign(window, { drawShip });
