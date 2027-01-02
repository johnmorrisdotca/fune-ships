// The window that shows a ship on the sea. It draws only when something has changed and it can be seen, so at rest it asks nothing of the machine.
import { ACESFilmicToneMapping, type BufferGeometry, Color, DataTexture, DirectionalLight, Fog, HemisphereLight, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, PCFShadowMap, Path, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, Shape, ShapeGeometry, Vector2, Vector3, WebGLRenderer, type WebGLRenderTarget } from "three";
import { Sky } from "three/addons/objects/Sky.js";
import { isBoatId, type ShipId, waterlineOf } from "../src/index.ts";
import { loadShip, type ShipModel } from "../src/three.ts";
import type { Choice, View } from "./code.ts";

/** The view as `kazoku-view-controls` tells it: degrees turned and tipped, the zoom, and the move in pixels. */
export interface Look {
  yaw: number;
  tilt: number;
  zoom: number;
  panX: number;
  panY: number;
}

/** Where the camera stands with nothing turned: degrees round from the ship's side towards the bow, and degrees over the water. */
const [ROUND, OVER] = [38, 10];
/** The lens's angle, and how far off a ship is seen whole, in its own lengths. */
const [LENS, WHOLE] = [32, 1.22];

/** Each named view: how the controls stand, and the point of the ship that is looked at, in its lengths from the middle and over the water. */
export const VIEWS: Readonly<Record<View, Look & { at: readonly [along: number, up: number] }>> = {
  whole: { yaw: 0, tilt: 0, zoom: 1, panX: 0, panY: 0, at: [0, 0.045] },
  side: { yaw: ROUND, tilt: OVER - 2, zoom: 1, panX: 0, panY: 0, at: [0, 0.06] },
  bow: { yaw: -28, tilt: -4, zoom: 1.7, panX: 0, panY: 0, at: [0.24, 0.055] },
  stern: { yaw: 102, tilt: -6, zoom: 1.7, panX: 0, panY: 0, at: [-0.24, 0.055] },
  decks: { yaw: 12, tilt: -32, zoom: 1.6, panX: 0, panY: 0, at: [-0.02, 0.08] },
  above: { yaw: ROUND, tilt: -78, zoom: 1, panX: 0, panY: 0, at: [0, 0] },
};

// The water is level with the cut through the sides. Its hole follows the hull, including the transom.
export function seaFor(id: ShipId): BufferGeometry {
  if (!isBoatId(id)) return new PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2);
  const edge = 4500;
  const sea = new Shape([new Vector2(-edge, -edge), new Vector2(edge, -edge), new Vector2(edge, edge), new Vector2(-edge, edge)]);
  sea.holes.push(new Path(waterlineOf(id).outline.map(([x, z]) => new Vector2(x, -z))));
  const surface = new ShapeGeometry(sea);
  const uv = surface.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 9000 + 0.5, uv.getY(i) / 9000 + 0.5);
  return surface.rotateX(-Math.PI / 2);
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
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(LENS, 1, 1, 12000);
  private readonly sky = new Sky();
  private readonly sun = new DirectionalLight("#fff3de", 3.6);
  private readonly fill = new HemisphereLight("#bfdcf2", "#3c5a66", 0.45);
  private readonly water = waves();
  private readonly sea = new Mesh<BufferGeometry, MeshStandardMaterial>(new PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: "#0f4a63", roughness: 0.18, metalness: 0.05, normalMap: this.water, normalScale: new Vector2(0.28, 0.28) }));
  private readonly light: PMREMGenerator;
  private around?: WebGLRenderTarget;
  private shown?: ShipModel;
  private look: Look = VIEWS.whole;
  private at: readonly [along: number, up: number] = VIEWS.whole.at;
  private night = false;
  private seen = true;
  private frame = 0;
  private asked = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
    const { renderer, scene, sun } = this;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    // nothing in the scene moves by itself, so the shadows are drawn once for each ship and light
    renderer.shadowMap.autoUpdate = false;
    this.light = new PMREMGenerator(renderer);
    this.sky.scale.setScalar(9000);
    sun.castShadow = true;
    sun.shadow.mapSize.set(4096, 4096);
    this.sea.receiveShadow = true;
    scene.fog = new Fog("#b9d2e2", 900, 5200);
    scene.add(this.sky, sun, sun.target, this.fill, this.sea);
    this.lit();
    new ResizeObserver(() => this.wake()).observe(canvas);
    new IntersectionObserver((entries) => {
      this.seen = entries.at(-1)?.isIntersecting ?? true;
      this.wake();
    }).observe(canvas);
    document.addEventListener("visibilitychange", () => this.wake());
  }

  /** Asks for one more picture, unless one is already on its way. */
  private wake() {
    if (this.frame || !this.seen || document.hidden) return;
    delete this.canvas.dataset.still;
    this.frame = requestAnimationFrame(() => this.draw());
  }

  private draw() {
    this.frame = 0;
    const { shown, camera, canvas, renderer } = this;
    const [wide, high] = [canvas.clientWidth, canvas.clientHeight];
    if (!shown || !wide || !high) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(6e6 / (wide * high)), 4096 / Math.max(wide, high)));
    renderer.setSize(wide, high, false);
    this.place(shown, wide, high);
    // the nearest plane keeps close to the ship, so that thin layers far away stay apart
    camera.near = Math.max(0.5, shown.bounds.distanceToPoint(shown.root.worldToLocal(camera.position.clone())) * 0.35);
    camera.updateProjectionMatrix();
    renderer.render(this.scene, camera);
    canvas.dataset.still = "";
  }

  private place(shown: ShipModel, wide: number, high: number) {
    const { camera, look } = this;
    const { min, max } = shown.bounds;
    // a tall ship is looked at from farther away, and a narrow window still shows the whole ship
    const long = Math.max(max.x - min.x, max.y * 3.2);
    camera.aspect = wide / high;
    const off = (long * WHOLE * Math.max(1, 1.62 / camera.aspect)) / look.zoom;
    const round = ((ROUND - look.yaw) * Math.PI) / 180;
    const over = (Math.min(88, Math.max(0.6, OVER - look.tilt)) * Math.PI) / 180;
    // the near end of a ship looks longer than the far one, so the camera looks a little towards it
    const aim = new Vector3((max.x + min.x) / 2 + (this.at[0] + 0.09 * Math.sin(round)) * long, this.at[1] * long, 0);
    camera.position.set(Math.sin(round) * Math.cos(over), Math.sin(over), Math.cos(round) * Math.cos(over)).multiplyScalar(off).add(aim);
    camera.position.y = Math.max(camera.position.y, 1.5);
    camera.lookAt(aim);
    camera.setViewOffset(wide, high, -look.panX, -look.panY, wide, high);
    camera.updateMatrixWorld();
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
    this.renderer.shadowMap.needsUpdate = true;
  }

  /** Turns the camera, and with `view` also chooses the point it looks at. */
  turn(look: Look, view?: View) {
    this.look = look;
    if (view) this.at = VIEWS[view].at;
    this.wake();
  }

  /** Shows a ship. Resolves to false when another was asked for meanwhile. */
  async show({ ship, detail, night }: Choice): Promise<boolean> {
    const mine = ++this.asked;
    const same = this.shown?.id === ship && this.shown.detail === detail;
    const next = same ? this.shown : await loadShip(ship, { detail });
    if (mine !== this.asked) {
      if (!same) next?.dispose();
      return false;
    }
    if (next && !same) {
      this.shown?.dispose();
      this.shown = next;
      this.sea.geometry.dispose();
      this.sea.geometry = seaFor(ship);
      next.root.position.y = -next.water;
      this.scene.add(next.root);
      next.root.updateMatrixWorld();
    }
    this.night = night;
    this.lit();
    this.wake();
    return true;
  }

  /** What the window shows now, as a picture. */
  picture(): string {
    this.draw();
    return this.renderer.domElement.toDataURL("image/jpeg", 0.85);
  }
}
