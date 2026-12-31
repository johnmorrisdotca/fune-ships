---
title: 困ったときは
section: troubleshooting
order: 4
description: モデルのファイルが見つからない、船が暗い、船が水に沈む、細い線がちらつく、id が見つからない、というときの対処法です。
---

## モデルのファイルが見つからない

何も指定しないと、`loadShip` はパッケージのファイルの隣にある `assets` フォルダーを探します。バンドラーを使うとファイルの場所が変わるので、見つからなくなります。ファイルの URL を `url` に渡すか、`setAssetBase` でフォルダーを指定してください。どちらの方法も[バンドラー、TypeScript、ビルドなしのページ、iframe](pages-and-bundlers.md)で説明しています。

```js
import { assetUrl } from "@johnmorrisdotca/fune-ships/three";

console.log(assetUrl("titanic")); // いま loadShip が探す場所
```

## 船が暗い

モデルには色がありますが、シーンを照らす光はありません。太陽の光と空の光を加え、トーンマッピングを設定してください。`setLights(true)` でつくのは、船の窓などの明かりだけです。

## 船が海の上に浮いている、または沈んでいる

船底が y = 0 です。海の高さを `sea` として、`ship.root.position.y = sea - ship.water` と設定してください。

## 遠くの細い線がちらつく

カメラの `near` がとても小さいと、遠くにある近い層どうしの前後を区別できません。シーンに合わせて、できるだけ大きくしてください。船全体を見るなら1くらいです。

## id が見つからない

`shipOf` は、存在しない id を渡すとエラーになり、すべての id を表示します。ユーザーが入力した文字列は、先に `isShipId` で確かめてください。

```js
import { isShipId } from "@johnmorrisdotca/fune-ships";

console.log(isShipId("titanic"), isShipId("ark")); // true false
```
