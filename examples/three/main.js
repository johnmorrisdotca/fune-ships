// A ship from its plain triangles, with no model file to serve.
import { MATERIALS, meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
import * as THREE from "three";

const scene = new THREE.Scene();
for (const [name, { p, n, i }] of meshOf(piecesOf("bob"))) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  geometry.setIndex(i);
  const { color, metal, rough } = MATERIALS[name];
  scene.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, metalness: metal * 0.3, roughness: rough })));
}
const sun = new THREE.DirectionalLight("#fff3de", 3);
sun.position.set(2, 3, 2);
scene.add(sun, new THREE.HemisphereLight("#dfeeff", "#555566", 2));
const camera = new THREE.PerspectiveCamera(32, 600 / 360, 1, 1000);
camera.position.set(70, 35, 90);
camera.lookAt(0, 10, 0);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("scene"), antialias: true });
renderer.render(scene, camera);
