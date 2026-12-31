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

## The shapes without three.js

`./pieces` has 23 ships as plain data. [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) has the same landing ships.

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
