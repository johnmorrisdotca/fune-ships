import * as THREE from 'three';
import { loadShip } from '@johnmorrisdotca/fune-ships/three';
import url from '@johnmorrisdotca/fune-ships/assets/titanic.glb?url'; // Vite; elsewhere, the address you serve the file from

export async function start(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, canvas.clientWidth / canvas.clientHeight, 1, 2690);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.position.set(215, 65, 269); // metres
  camera.lookAt(0, 0, 0);
  const sun = new THREE.DirectionalLight('#fff3de', 3);
  sun.position.set(2, 3, 2);
  scene.add(sun, new THREE.HemisphereLight('#dfeeff', '#556', 2));
  const ship = await loadShip('titanic', { url });
  ship.root.position.y = -ship.water; // the sea is at 0, 10.54 m over the keel
  scene.add(ship.root);
  renderer.render(scene, camera);
  return () => { ship.dispose(); renderer.dispose(); };
}
