// The window that shows a ship on the sea. It draws only when something has changed and it can be seen, so at rest it asks nothing of the machine.
import { ACESFilmicToneMapping, Color, DataTexture, DirectionalLight, Fog, HemisphereLight, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, Vector2, Vector3, WebGLRenderer, type WebGLRenderTarget } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Sky } from "three/addons/objects/Sky.js";
import type { Detail, ShipId } from "../src/index.ts";
import { loadShip, type ShipModel } from "../src/three.ts";
import { modelUrl } from "./models.ts";

/** Where the camera stands and what it looks at, in lengths of the ship over the water. */
export const VIEWS = {
  whole: { from: [0.66, 0.2, 0.8], to: [0.03, 0.04, 0] },
  side: { from: [0, 0.07, 1.8], to: [0, 0.07, 0] },
  bow: { from: [0.98, 0.26, -0.42], to: [0.18, 0.06, 0] },
  stern: { from: [-0.98, 0.28, 0.44], to: [-0.2, 0.07, 0] },
  decks: { from: [-0.08, 0.5, 0.5], to: [-0.03, 0.1, 0] },
  above: { from: [0, 1.75, 0.002], to: [0, 0, 0] },
} as const satisfies Record<string, { from: readonly number[]; to: readonly number[] }>;
export type View = keyof typeof VIEWS;
export const isView = (name: string | null): name is View => name !== null && name in VIEWS;

export interface Choice {
  ship: ShipId;
  detail: Detail;
  view: View;
  night: boolean;
}

/** Small waves for the sea, as a picture of slopes that repeats. */
function waves(): DataTexture {
  const N = 128;
  const data = new Uint8Array(N * N * 4);
  const height = (x: number, y: number) => {
    let sum = 0;
    for (let k = 1; k <= 22; k++) {
      const [turn, tight] = [k * 2.4, 1 + (k % 9)];
      const [u, v] = [Math.round(Math.cos(turn) * tight * 2), Math.round(Math.sin(turn) * tight * 2)];
      sum += Math.sin(((x * u + y * v) / N) * Math.PI * 2 + k * k) / (tight + 1);
    }
    return sum;
  };
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const [dx, dy] = [height(x + 1, y) - height(x - 1, y), height(x, y + 1) - height(x, y - 1)];
      const long = Math.hypot(dx, dy, 0.9);
      data.set([(0.5 - dx / long / 2) * 255, (0.5 - dy / long / 2) * 255, (0.5 + 0.45 / long) * 255, 255], (y * N + x) * 4);
    }
  const texture = new DataTexture(data, N, N);
  Object.assign(texture, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  return texture;
}

export class Stage {
  private readonly box: HTMLElement;
  private readonly renderer = new WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(32, 1, 1, 12000);
  private readonly turn: OrbitControls;
  private readonly sky = new Sky();
  private readonly sun = new DirectionalLight("#fff3de", 3.6);
  private readonly fill = new HemisphereLight("#bfdcf2", "#3c5a66", 0.45);
  private readonly water = waves();
  private readonly sea = new Mesh(new PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: "#0f4a63", roughness: 0.18, metalness: 0.05, normalMap: this.water, normalScale: new Vector2(0.28, 0.28) }));
  private readonly light: PMREMGenerator;
  private around?: WebGLRenderTarget;
  private shown?: ShipModel;
  private view: View = "whole";
  private night = false;
  private seen = true;
  private frame = 0;
  private asked = 0;

  constructor(box: HTMLElement) {
    this.box = box;
    const { renderer, scene, sun } = this;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    box.append(renderer.domElement);
    this.light = new PMREMGenerator(renderer);
    this.sky.scale.setScalar(9000);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    this.sea.receiveShadow = true;
    scene.fog = new Fog("#b9d2e2", 900, 5200);
    scene.add(this.sky, sun, sun.target, this.fill, this.sea);
    this.turn = new OrbitControls(this.camera, renderer.domElement);
    this.turn.maxPolarAngle = 1.555;
    this.turn.enableZoom = false;
    this.turn.enablePan = false;
    this.turn.addEventListener("change", () => this.wake());
    this.lit();
    new ResizeObserver(() => this.fit()).observe(box);
    new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      this.wake();
    }).observe(box);
    document.addEventListener("visibilitychange", () => this.wake());
  }

  private fit() {
    const [wide, high] = [this.box.clientWidth, this.box.clientHeight];
    if (!wide || !high) return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(6e6 / (wide * high)), 4096 / Math.max(wide, high)));
    this.renderer.setSize(wide, high);
    this.camera.aspect = wide / high;
    this.place();
  }

  /** Asks for one more picture, unless one is already on its way. */
  private wake() {
    if (!this.frame && this.seen && !document.hidden) this.frame = requestAnimationFrame(() => this.draw());
  }

  private draw() {
    this.frame = 0;
    // the nearest plane keeps close to the ship, so that thin layers far away stay apart
    const { shown, camera } = this;
    camera.near = shown ? Math.max(0.5, shown.bounds.distanceToPoint(shown.root.worldToLocal(camera.position.clone())) * 0.35) : 1;
    camera.updateProjectionMatrix();
    this.renderer.render(this.scene, camera);
  }

  /** The sky, the sun and the ship's own lights, for the day or for the night. */
  private lit() {
    const { night, sky, sun, scene } = this;
    const from = night ? new Vector3(-0.8, 0.035, 0.6) : new Vector3(0.62, 0.72, 0.42);
    const { uniforms } = sky.material;
    Object.assign(uniforms.turbidity, { value: night ? 6 : 1.6 });
    Object.assign(uniforms.rayleigh, { value: night ? 2.4 : 0.9 });
    Object.assign(uniforms.mieCoefficient, { value: 0.003 });
    uniforms.sunPosition.value.copy(from);
    const alone = new Scene();
    const copy = sky.clone();
    alone.add(copy);
    this.around?.dispose();
    this.around = this.light.fromScene(alone, 0, 1, 20000);
    scene.environment = this.around.texture;
    scene.environmentIntensity = 0.3;
    this.renderer.toneMappingExposure = night ? 0.95 : 0.5;
    const long = this.shown ? this.shown.bounds.max.x - this.shown.bounds.min.x : 300;
    sun.position.copy(from.setY(Math.max(0.3, from.y)).normalize().multiplyScalar(long * 1.4));
    sun.color.set(night ? "#8fa8d8" : "#fff3de");
    sun.intensity = night ? 1.2 : 3.6;
    Object.assign(sun.shadow.camera, { left: -long * 0.56, right: long * 0.56, top: long * 0.4, bottom: -long * 0.4, near: long * 0.1, far: long * 3 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = long * 0.0004;
    this.fill.intensity = night ? 0.9 : 0.45;
    this.sea.material.color.set(night ? "#1a5570" : "#0f4a63");
    (scene.fog as Fog).color = new Color(night ? "#4a4650" : "#b9d2e2");
    // a small ship gets smaller waves
    this.water.repeat.setScalar((260 * 330) / Math.max(150, long));
    this.shown?.setLights(night);
  }

  private place() {
    const { shown, camera, turn } = this;
    if (!shown) return;
    // a tall ship is looked at from farther away
    const long = Math.max(shown.bounds.max.x - shown.bounds.min.x, shown.bounds.max.y * 3.2);
    const middle = (shown.bounds.max.x + shown.bounds.min.x) / 2;
    const { from, to } = VIEWS[this.view];
    // a narrow window still shows the whole ship
    const wide = Math.max(1, 1.5 / camera.aspect);
    turn.target.set(to[0], to[1], to[2]).multiplyScalar(long);
    camera.position.set(from[0], from[1], from[2]).multiplyScalar(long).sub(turn.target).multiplyScalar(wide).add(turn.target);
    turn.target.x += middle;
    camera.position.x += middle;
    turn.update();
    this.wake();
  }

  /** Shows a ship. Resolves to false when another was asked for meanwhile. */
  async show({ ship, detail, view, night }: Choice): Promise<boolean> {
    const mine = ++this.asked;
    const same = this.shown?.id === ship && this.shown.detail === detail;
    const next = same ? this.shown : await loadShip(ship, { detail, url: modelUrl(ship, detail) });
    if (mine !== this.asked) {
      if (!same) next?.dispose();
      return false;
    }
    if (next && !same) {
      this.shown?.dispose();
      this.shown = next;
      next.root.position.y = -next.water;
      this.scene.add(next.root);
      next.root.updateMatrixWorld();
    }
    this.view = view;
    this.night = night;
    this.lit();
    this.place();
    return true;
  }

  /** What the window shows now, as a picture. */
  picture(): string {
    this.draw();
    return this.renderer.domElement.toDataURL("image/jpeg", 0.85);
  }
}
