---
title: How the ships are made
section: explanation
order: 3
description: Which ships are measured, which are judged by eye, whose work each model is, and how to use the shapes without three.js.
---

## Code, then files

Every ship but one is built by this package's own code. The build turns that code into the `.glb` files that `loadShip` reads. The same code always gives the same ship.

- **The landing ships and recovery ships** are made of simple pieces: round bodies and flat plates. Their hulls have the size their owners give, and what stands on them is measured from photographs against that hull.
- **The Titanic** is measured from the builders' plans printed in 1911.
- **The cruise liners** have the length and width that their sources give. Their decks are judged by eye from photographs, not taken from deck plans.
- **Gabriella** is by FHA_studios, under CC BY 4.0, and has been changed. A page that shows her must name her maker. `CREDITS` has the words.

No name, logo, flag or hull artwork is drawn on any ship.

## What each ship says of itself

```js
import { shipOf } from "@johnmorrisdotca/fune-ships";

const { drawnFrom, note } = shipOf("ocisly");
console.log(drawnFrom);
console.log(note);
```

`drawnFromJa` and `noteJa` have the same in Japanese.

## The height of the water

A ship floats at its draught when a source gives one. Otherwise the height is judged by eye, for a scene only, and `judged` says so.

```js
import { waterOf } from "@johnmorrisdotca/fune-ships";

console.log(waterOf("titanic")); // { height: 10.54, judged: false }
console.log(waterOf("bob").judged); // true
```

## A hole in the water

For the six boats, `waterlineOf(id)` gives the height, `judged` and a loop of `[x, z]` points in metres. The last point joins the first. Both models use the same outline. Here the water is at zero. The turn about x takes the second coordinate of the flat shape to −z, so use `-z` in the path. Use the `root` from `loadShip("gondola")` in place of the empty group in this example.

```js
import { Group, Mesh, MeshStandardMaterial, Path, Scene, Shape, ShapeGeometry, Vector2 } from "three";
import { waterlineOf } from "@johnmorrisdotca/fune-ships";

const scene = new Scene();
const root = new Group();
const { height, outline } = waterlineOf("gondola");
root.position.y = -height;

const sea = new Shape([
  new Vector2(-50, -50), new Vector2(50, -50),
  new Vector2(50, 50), new Vector2(-50, 50),
]);
sea.holes.push(new Path(outline.map(([x, z]) => new Vector2(x, -z))));
const water = new Mesh(new ShapeGeometry(sea), new MeshStandardMaterial({ color: 0x147c81 }));
water.rotation.x = -Math.PI / 2;
scene.add(root, water);
```

If the boat moves, move the hole with it. The outline follows the hull, so the oars and the motor can still dip into the water.

## Moving parts and colours

Use `boat.root.getObjectByName("oar")` to find the gondola's oar. Each part turns about its own pivot. Both the workboat and the ferry have `helm` and `propeller`. Turn the ferry’s `rudder` about y and its propeller about x. The sailing yacht has `helm` about x and `rudder` about y.

Turn the gondola’s `oar` and the sampan’s `scull` about y up to 25° either way. Steer the workboat’s `motor` about y up to 35° either way. Its `propeller` turns about local x and follows the motor as it steers. Open the ferry’s `port-door` to +90° and `starboard-door` to −90° about y.

To tint the gondola's seat or the sampan's hull, find the material named `boat-cloth` or `sampan-paint` on the meshes of the loaded boat and set its colour.

## The shapes without three.js

`./pieces` has 29 ships as plain data. [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) has the same landing ships.

```js
import { boundsOf, meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";

const triangles = meshOf(piecesOf("bob"));
console.log(boundsOf(triangles).max[1]); // the top of the mast over the keel
```

`./liners` has the eleven detailed liners as triangles. A part can be left out, so that your scene can put its own there.

```js
import { liner } from "@johnmorrisdotca/fune-ships/liners";

console.log(liner("star-of-the-seas", "coarse", ["hung-pool"]).triangles);
```
