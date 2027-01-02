---
title: はじめに
section: tutorial
order: 1
description: three.js のシーンの海にタイタニックを浮かべ、明かりをつけて、出典のあるデータを読みます。
---

Fune Ships（船）には、38隻の船がメートル単位の3Dモデルで入っています。大型クルーズ客船12隻、タイタニック、フェリー2隻、小型船4隻、ロケットを受け止めたり回収したりする船などです。数字の一つひとつに出典があります。全長が不明な場合は「—」で示します。

## インストール

```sh
npm install @johnmorrisdotca/fune-ships three
```

## 海に1隻浮かべる

`loadShip` で船を読み込みます。船底が y = 0 なので、高さ0の海に浮かべるには `water` の分だけ下げます。

```js no-run
import * as THREE from "three";
import { loadShip } from "@johnmorrisdotca/fune-ships/three";

const scene = new THREE.Scene();
const ship = await loadShip("titanic");
ship.root.position.y = -ship.water;
scene.add(ship.root);
```

船首は +x、右舷は +z の向きです。船の中央が x = 0 にあります。

モデルには色がありますが、シーンを照らす光はありません。[three.js の例](https://github.com/johnmorrisdotca/fune-ships/tree/main/examples/three)のように、太陽の光と空の光を加えてください。

## 夜にする

`setLights(true)` で、窓、照明、プールの明かりがつきます。`setLights(false)` で消えます。

## 使い終わったら

`dispose()` は、船をシーンから外し、グラフィックスのメモリーを解放します。

## データと出典

```js
import { shipOf, SOURCES } from "@johnmorrisdotca/fune-ships";

const { value, source } = shipOf("titanic").sizes["Hull length"];
console.log(value); // 269.06
if (source) console.log(SOURCES[source].url);
```

出典が見つからない数字は `null` です。推測の値は入れていません。
