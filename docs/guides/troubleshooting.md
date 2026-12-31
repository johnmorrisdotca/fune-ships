---
title: Troubleshooting
section: troubleshooting
order: 4
description: A model file that is not found, a dark ship, a ship under the water, thin lines that flicker, an unknown id.
---

## The model file is not found

Left alone, `loadShip` looks for the `assets` folder beside the package's own files. A bundler moves those files, so the address no longer fits. Pass the file's own address as `url`, or name your folder with `setAssetBase`. [Bundlers, TypeScript, plain pages and iframes](pages-and-bundlers.md) shows both.

```js
import { assetUrl } from "@johnmorrisdotca/fune-ships/three";

console.log(assetUrl("titanic")); // where loadShip would look now
```

## The ship is dark

The models carry colours and no lamps for the scene. Give your scene a sun and a sky light, and set a tone mapping. `setLights(true)` lights the ship's own windows only.

## The ship stands on the sea, or under it

The keel is at y = 0. Set `ship.root.position.y = sea - ship.water`, where `sea` is the height of your water.

## Thin lines flicker far away

A camera with a very small `near` cannot tell close layers apart from a distance. Set `near` as large as your scene allows, such as 1 for a ship seen whole.

## An unknown id

`shipOf` throws for an id that it does not have, and lists all the ids. For a text that came from a user, ask `isShipId` first.

```js
import { isShipId } from "@johnmorrisdotca/fune-ships";

console.log(isShipId("titanic"), isShipId("ark")); // true false
```
