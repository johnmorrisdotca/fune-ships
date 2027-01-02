// What an address asks for, and the code that the page offers to copy.
import { type Detail, fileOf, hasFar, isBoatId, isShipId, type ShipId, shipOf, waterOf } from "../src/index.ts";
import { type Language, SITE } from "./words.ts";

export const VIEW_NAMES = ["whole", "side", "bow", "stern", "decks", "above"] as const;
export type View = (typeof VIEW_NAMES)[number];

export interface Choice {
  ship: ShipId;
  detail: Detail;
  view: View;
  night: boolean;
}

/** The choice in an address: ?ship=titanic&view=bow&night=1&detail=far. A ship in the path wins over one in the query. */
export function readChoice(search: string, path = ""): Choice {
  const asked = new URLSearchParams(search);
  const inPath = path.split("/").findLast(isShipId);
  const [wanted, view] = [inPath ?? asked.get("ship") ?? "", asked.get("view") as View];
  const ship = isShipId(wanted) ? wanted : "titanic";
  return { ship, detail: asked.get("detail") === "far" && hasFar(ship) ? "far" : "near", view: VIEW_NAMES.includes(view) ? view : "whole", night: asked.get("night") === "1" };
}

/** Writes everything but the ship into an address's query. */
export function writeChoice(query: URLSearchParams, { detail, view, night }: Choice): void {
  const values = { detail: detail === "far" ? "far" : "", view: view === "whole" ? "" : view, night: night ? "1" : "" };
  for (const [key, value] of Object.entries(values)) {
    if (value) query.set(key, value);
    else query.delete(key);
  }
}

const NAME = "@johnmorrisdotca/fune-ships";
const THREE_VERSION = "0.186.1";

/** The few lines that bring a ship in, for the page's own scene. */
export function importLines({ ship, detail, night }: Choice): string {
  const options = [detail === "far" ? 'detail: "far"' : "", "url", night ? "lights: true" : ""].filter(Boolean).join(", ");
  return `import { loadShip } from "${NAME}/three";
import url from "${NAME}/assets/${fileOf(ship, detail)}?url"; // Vite

const ship = await loadShip("${ship}", { ${options} });
ship.root.position.y = -ship.water; // the sea is at 0
scene.add(ship.root);`;
}

/** A module that draws the ship on a canvas. `cdn` leaves the file's address to the package itself. */
function scene({ ship, detail, night }: Choice, cdn = false): string {
  const long = Math.round(shipOf(ship).sizes["Hull length"].value ?? (isBoatId(ship) ? 16 : 100));
  const options = [detail === "far" ? 'detail: "far"' : "", cdn ? "" : "url", night ? "lights: true" : ""].filter(Boolean).join(", ");
  const file = cdn ? "" : `import url from "${NAME}/assets/${fileOf(ship, detail)}?url"; // Vite; elsewhere, the address you serve the file from\n`;
  return `${file}import { loadShip } from "${NAME}/three";
import * as THREE from "three";

${cdn ? "" : "export "}async function start(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, canvas.width / canvas.height, ${isBoatId(ship) ? 0.1 : 1}, ${long * 10});
  renderer.setSize(canvas.width, canvas.height, false);
  camera.position.set(${Math.round(long * 0.8)}, ${Math.round(long * 0.24)}, ${long}); // metres
  camera.lookAt(0, 0, 0);
  const sun = new THREE.DirectionalLight("#fff3de", 3);
  sun.position.set(2, 3, 2);
  scene.add(sun, new THREE.HemisphereLight("#dfeeff", "#555566", 2));
  const ship = await loadShip("${ship}"${options ? `, { ${options} }` : ""});
  ship.root.position.y = -ship.water; // the sea is at 0, ${waterOf(ship).height} m over the keel
  scene.add(ship.root);
  renderer.render(scene, camera);
  return () => {
    ship.dispose();
    renderer.dispose();
  };
}`;
}

/** The code of one tab of the panel. `size` is the width of the picture in pixels, `address` where the embed page is. */
export function embedCode(kind: string, choice: Choice, size: number, version: string, language: Language = "en", address: string = SITE): string {
  const { ship } = choice;
  const canvas = `width="${size}" height="${Math.round(size * 0.6)}"`;
  if (kind === "iframe") {
    const query = new URLSearchParams({ ship });
    writeChoice(query, choice);
    if (language === "ja") query.set("lang", "ja");
    return `<iframe src="${address}embed.html?${query.toString().replaceAll("&", "&amp;")}" title="${shipOf(ship).name}"\n  ${canvas} loading="lazy" style="border: 0"></iframe>`;
  }
  if (kind === "html") {
    const cdn = "https://cdn.jsdelivr.net/npm";
    const map = JSON.stringify({ imports: { three: `${cdn}/three@${THREE_VERSION}/build/three.module.js`, "three/addons/": `${cdn}/three@${THREE_VERSION}/examples/jsm/`, [`${NAME}/three`]: `${cdn}/${NAME}@${version}/dist/three.js` } }, null, 2);
    return `<canvas id="ship" ${canvas}></canvas>\n<script type="importmap">\n${map}\n</script>\n<script type="module">\n${scene(choice, true)}\nstart(document.getElementById("ship"));\n</script>`;
  }
  const file = `// ship.js\n${scene(choice)}\n\n`;
  const effect = "const stop = start(canvas";
  const end = "return () => stop.then((end) => end());";
  if (kind === "react") return `${file}// Ship.jsx\nimport { useEffect, useRef } from "react";\nimport { start } from "./ship.js";\n\nexport function Ship() {\n  const canvas = useRef(null);\n  useEffect(() => {\n    ${effect}.current);\n    ${end}\n  }, []);\n  return <canvas ref={canvas} ${canvas.replaceAll(/"(\d+)"/g, "{$1}")} />;\n}`;
  if (kind === "vue") return `${file}<!-- Ship.vue -->\n<script setup>\nimport { onBeforeUnmount, onMounted, ref } from "vue";\nimport { start } from "./ship.js";\n\nconst canvas = ref();\nlet stop;\nonMounted(() => {\n  stop = start(canvas.value);\n});\nonBeforeUnmount(() => stop.then((end) => end()));\n</script>\n\n<template><canvas ref="canvas" ${canvas}></canvas></template>`;
  if (kind === "svelte") return `${file}<!-- Ship.svelte -->\n<script>\n  import { onMount } from "svelte";\n  import { start } from "./ship.js";\n\n  let canvas;\n  onMount(() => {\n    ${effect});\n    ${end}\n  });\n</script>\n\n<canvas bind:this={canvas} ${canvas}></canvas>`;
  if (kind === "angular") return `${file}// ship.component.ts\nimport { afterNextRender, Component, DestroyRef, ElementRef, inject, viewChild } from "@angular/core";\nimport { start } from "./ship.js";\n\n@Component({ selector: "app-ship", template: '<canvas #canvas ${canvas}></canvas>' })\nexport class ShipComponent {\n  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>("canvas");\n\n  constructor() {\n    const gone = inject(DestroyRef);\n    afterNextRender(() => {\n      const stop = start(this.canvas().nativeElement);\n      gone.onDestroy(() => stop.then((end) => end()));\n    });\n  }\n}`;
  return `${file}// main.js, for a page with <canvas ${canvas}></canvas>\nimport { start } from "./ship.js";\n\nstart(document.querySelector("canvas"));`;
}
