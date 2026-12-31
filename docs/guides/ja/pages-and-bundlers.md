---
title: バンドラー、TypeScript、ビルドなしのページ、iframe
section: how-to
order: 2
description: Vite や webpack でモデルのファイルを使う方法、自分で配信する方法、CDN から読み込む方法、埋め込みページを iframe で表示する方法です。
---

モデルは、パッケージの `assets` フォルダーにある `.glb` ファイルです。`loadShip` にファイルの場所を伝える方法は3つあります。

## Vite で使う

ファイルの URL を読み込み、`url` に渡します。読み込んだ船だけがビルドに入ります。

```js no-check
import { loadShip } from "@johnmorrisdotca/fune-ships/three";
import url from "@johnmorrisdotca/fune-ships/assets/titanic.glb?url";

const ship = await loadShip("titanic", { url });
```

webpack では、`new URL("@johnmorrisdotca/fune-ships/assets/titanic.glb", import.meta.url).href` で同じ URL が得られます。

## 自分のフォルダーから配信する

パッケージの `dist/assets` フォルダーをサイトにコピーして、場所を一度だけ指定します。

```js
import { assetUrl, setAssetBase } from "@johnmorrisdotca/fune-ships/three";

setAssetBase("/ships/");
console.log(assetUrl("titanic")); // /ships/titanic.glb
```

そのあとは、`loadShip("titanic")` だけでファイルが見つかります。

## ビルドなしのページで使う

インポートマップで、three.js とこのパッケージの場所をブラウザーに伝えます。モデルのファイルはパッケージの中にあるので、ほかの設定はいりません。ページ全体は [CDN の例](https://github.com/johnmorrisdotca/fune-ships/tree/main/examples/cdn)にあります。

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

## TypeScript で使う

型定義はパッケージに入っています。

```ts
import { fileOf, type Ship, SHIPS } from "@johnmorrisdotca/fune-ships";

const cruise: Ship[] = SHIPS.filter(({ kind }) => kind === "cruise");
console.log(cruise.map(({ id }) => fileOf(id, "far")));
```

## React、Vue、Svelte、Angular で使う

カスタム要素やコンポーネントはありません。キャンバスが表示されたら船を読み込み、なくなるときに `dispose()` を呼びます。デモの「導入方法」タブで船を選ぶと、4つそれぞれのコードが表示されます。

## iframe で表示する

埋め込みページは、船を1隻表示します。`ship` で船の id、`view` で見る場所（`whole`、`side`、`bow`、`stern`、`decks`、`above`）、`lang` で言語（`en` か `ja`）を選びます。`night=1` で明かりがつきます。

```html
<iframe src="https://johnmorrisdotca.github.io/fune-ships/embed.html?ship=titanic&view=bow"
  title="タイタニック" width="480" height="288" loading="lazy" style="border: 0"></iframe>
```

## 遠景用の軽いモデル

タイタニックと詳しい客船には、140〜250 KB の軽いモデルもあります。`detail: "far"` で読み込みます。ほかの船のモデルは1種類です。

```js
import { fileOf, hasFar } from "@johnmorrisdotca/fune-ships";

console.log(hasFar("titanic"), fileOf("titanic", "far")); // true titanic.far.glb
```
