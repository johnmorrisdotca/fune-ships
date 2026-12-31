// The code the demo page offers to copy.
import { fileOf, shipOf, waterOf } from "../src/index.ts";
import type { Choice } from "./stage.ts";
import type { Language } from "./words.ts";

const NAME = "@johnmorrisdotca/fune-ships";
const PAGE = "https://johnmorrisdotca.github.io/fune-ships/";

function code({ ship, detail, night }: Choice): string {
  const long = Math.round(shipOf(ship).sizes["Hull length"]?.value ?? 100);
  const options = [detail === "far" ? "detail: 'far'" : "", "url", night ? "lights: true" : ""].filter(Boolean).join(", ");
  return `import * as THREE from 'three';
import { loadShip } from '${NAME}/three';
import url from '${NAME}/assets/${fileOf(ship, detail)}?url'; // Vite; elsewhere, the address you serve the file from

export async function start(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, canvas.clientWidth / canvas.clientHeight, 1, ${long * 10});
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.position.set(${Math.round(long * 0.8)}, ${Math.round(long * 0.24)}, ${Math.round(long)}); // metres
  camera.lookAt(0, 0, 0);
  const sun = new THREE.DirectionalLight('#fff3de', 3);
  sun.position.set(2, 3, 2);
  scene.add(sun, new THREE.HemisphereLight('#dfeeff', '#556', 2));
  const ship = await loadShip('${ship}', { ${options} });
  ship.root.position.y = -ship.water; // the sea is at 0, ${waterOf(ship).height} m over the keel
  scene.add(ship.root);
  renderer.render(scene, camera);
  return () => { ship.dispose(); renderer.dispose(); };
}`;
}

export const address = ({ ship, detail, view, night }: Choice): string => `ship=${ship}${detail === "far" ? "&detail=far" : ""}${view === "whole" ? "" : `&view=${view}`}${night ? "&night=1" : ""}`;

/** The code for one tab, for the ship on show. */
export function snippet(kind: string, choice: Choice, size: number, language: Language): string {
  const canvas = `width="${size}" height="${Math.round(size * 0.6)}"`;
  const file = `// ship.js\n${code(choice)}\n\n`;
  const stop = "return () => { stop.then(end => end()); };";
  if (kind === "iframe") return `<iframe src="${PAGE}embed.html?${address(choice)}&lang=${language}" ${canvas} loading="lazy" title="${shipOf(choice.ship).name}" style="border:0"></iframe>`;
  if (kind === "react") return `${file}// Ship.jsx\nimport { useEffect, useRef } from 'react';\nimport { start } from './ship.js';\n\nexport function Ship() {\n  const canvas = useRef(null);\n  useEffect(() => { const stop = start(canvas.current); ${stop} }, []);\n  return <canvas ref={canvas} ${canvas} />;\n}`;
  if (kind === "vue") return `${file}<!-- Ship.vue -->\n<script setup>\nimport { onBeforeUnmount, onMounted, ref } from 'vue';\nimport { start } from './ship.js';\n\nconst canvas = ref();\nlet stop;\nonMounted(() => { stop = start(canvas.value); });\nonBeforeUnmount(() => stop.then(end => end()));\n</script>\n\n<template><canvas ref="canvas" ${canvas} /></template>`;
  if (kind === "svelte") return `${file}<!-- Ship.svelte -->\n<script>\n  import { onMount } from 'svelte';\n  import { start } from './ship.js';\n\n  let canvas;\n  onMount(() => { const stop = start(canvas); ${stop} });\n</script>\n\n<canvas bind:this={canvas} ${canvas}></canvas>`;
  if (kind === "angular") return `${file}// ship.component.ts\nimport { Component, ElementRef, afterNextRender, inject, DestroyRef, viewChild } from '@angular/core';\nimport { start } from './ship.js';\n\n@Component({ selector: 'app-ship', template: '<canvas #canvas ${canvas}></canvas>' })\nexport class Ship {\n  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');\n  private gone = inject(DestroyRef);\n  constructor() { afterNextRender(() => { const stop = start(this.canvas().nativeElement); this.gone.onDestroy(() => { stop.then(end => end()); }); }); }\n}`;
  return `${file}// main.js, for a page with <canvas ${canvas}></canvas>\nimport { start } from './ship.js';\n\nstart(document.querySelector('canvas'));`;
}
