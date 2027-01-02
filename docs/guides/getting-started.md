---
title: Getting started
section: tutorial
order: 1
description: Put the Titanic on the sea in a three.js scene, turn her lights on, and read her facts with their sources.
---

Fune Ships holds 38 ships as 3D models in metres, including twelve large cruise ships, the Titanic, two ferries, four small boats and ships that catch and fetch rockets. Each figure names its source. A dash marks a missing length.

## Install

```sh
npm install @johnmorrisdotca/fune-ships three
```

## One ship on the sea

`loadShip` brings a ship in. Its keel is at y = 0, so lower it by `water` to float it on a sea at height 0.

```js no-run
import * as THREE from "three";
import { loadShip } from "@johnmorrisdotca/fune-ships/three";

const scene = new THREE.Scene();
const ship = await loadShip("titanic");
ship.root.position.y = -ship.water;
scene.add(ship.root);
```

The bow points towards +x and starboard towards +z. The middle of the ship is at x = 0.

The models carry colours and no lamps for the scene. Add a sun and a sky light, as the [three.js example](https://github.com/johnmorrisdotca/fune-ships/tree/main/examples/three) does.

## At night

`setLights(true)` turns on the windows, the lamps and the pools. `setLights(false)` turns them off again.

## When you are done

`dispose()` takes the ship out of its scene and frees what it holds on the graphics card.

## Facts and their sources

```js
import { shipOf, SOURCES } from "@johnmorrisdotca/fune-ships";

const { value, source } = shipOf("titanic").sizes["Hull length"];
console.log(value); // 269.06
if (source) console.log(SOURCES[source].url);
```

A figure that no source gives is `null`, never a guess.
