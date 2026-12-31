---
title: Bundlers, TypeScript, plain pages and iframes
section: how-to
order: 2
description: Hand out the model files with Vite or webpack, serve them yourself, load a ship from a CDN, or frame the embed page.
---

Each model is a `.glb` file in the package's `assets` folder. `loadShip` has to know its address, and there are three ways to give it.

## With Vite

Import the file's address and pass it as `url`. Only the ships you import go into your build.

```js no-check
import { loadShip } from "@johnmorrisdotca/fune-ships/three";
import url from "@johnmorrisdotca/fune-ships/assets/titanic.glb?url";

const ship = await loadShip("titanic", { url });
```

webpack gives the same address with `new URL("@johnmorrisdotca/fune-ships/assets/titanic.glb", import.meta.url).href`.

## From a folder of your own

Copy the package's `dist/assets` folder to your site and name it once.

```js
import { assetUrl, setAssetBase } from "@johnmorrisdotca/fune-ships/three";

setAssetBase("/ships/");
console.log(assetUrl("titanic")); // /ships/titanic.glb
```

After that, `loadShip("titanic")` finds its file.

## In a page without a build

An import map tells the browser where three.js and this package are. The model files are beside the package's own, so nothing else is needed. The [CDN example](https://github.com/johnmorrisdotca/fune-ships/tree/main/examples/cdn) is a whole page.

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.186.1/examples/jsm/",
    "@johnmorrisdotca/fune-ships/three": "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/fune-ships@0/dist/three.js"
  }
}
</script>
```

## With TypeScript

The types come with the package.

```ts
import { fileOf, type Ship, SHIPS } from "@johnmorrisdotca/fune-ships";

const cruise: Ship[] = SHIPS.filter(({ kind }) => kind === "cruise");
console.log(cruise.map(({ id }) => fileOf(id, "far")));
```

## In React, Vue, Svelte or Angular

There is no element or component. Load the ship when the canvas is on the page and call `dispose()` when it leaves. The demo's Use it tab writes this code for each of the four, for the ship you choose.

## In an iframe

The embed page shows one ship. `ship` is its id, `view` is `whole`, `side`, `bow`, `stern`, `decks` or `above`, `night=1` turns the lights on, and `lang` is `en` or `ja`.

```html
<iframe src="https://johnmorrisdotca.github.io/fune-ships/embed.html?ship=titanic&view=bow"
  title="RMS Titanic" width="480" height="288" loading="lazy" style="border: 0"></iframe>
```

## A lighter model for the distance

The Titanic and the detailed liners also have a model of 140 to 250 KB. Ask for it with `detail: "far"`. The other ships have one model for both.

```js
import { fileOf, hasFar } from "@johnmorrisdotca/fune-ships";

console.log(hasFar("titanic"), fileOf("titanic", "far")); // true titanic.far.glb
```
