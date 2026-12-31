---
title: 船の作り方
section: explanation
order: 3
description: どの船が実測で、どこが見た目の判断か、モデルの作者はだれか、three.js なしで形を使う方法を説明します。
---

## コードからファイルを作る

1隻を除いて、船はすべてこのパッケージのコードで作っています。ビルドのときに、`loadShip` が読み込む `.glb` ファイルになります。同じコードからは、いつも同じ船ができます。

- **着地船と回収船**は、丸い形と平らな板の組み合わせです。船体の大きさは持ち主が示している数字で、その上にあるものは、写真を船体と比べて測りました。
- **タイタニック**の寸法は、1911年に印刷された造船所の図面から取りました。
- **クルーズ客船**の長さと幅は出典のとおりです。甲板は写真を見て目で判断したもので、図面どおりではありません。
- **ガブリエラ**は FHA_studios の作品（CC BY 4.0）を変更したものです。この船を表示するページには、作者の名前が必要です。文面は `CREDITS` にあります。

名前、ロゴ、旗、船体の絵は、どの船にも描いていません。

## 船ごとの説明

```js
import { shipOf } from "@johnmorrisdotca/fune-ships";

const { drawnFromJa, noteJa } = shipOf("ocisly");
console.log(drawnFromJa);
console.log(noteJa);
```

英語の説明は `drawnFrom` と `note` にあります。

## 水面の高さ

出典に喫水があれば、その高さで浮かびます。なければ、シーンに置くためだけに目で判断した高さを使います。`judged` でどちらかがわかります。

```js
import { waterOf } from "@johnmorrisdotca/fune-ships";

console.log(waterOf("titanic")); // { height: 10.54, judged: false }
console.log(waterOf("bob").judged); // true
```

## three.js なしで形を使う

`./pieces` には、23隻が単純なデータで入っています。[Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) の着地船も同じ形です。

```js
import { boundsOf, meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";

const triangles = meshOf(piecesOf("bob"));
console.log(boundsOf(triangles).max[1]); // 船底からマストの先までの高さ
```

`./liners` には、詳しい客船11隻が三角形のデータで入っています。一部を外して、自分のシーンのものに置き換えられます。

```js
import { liner } from "@johnmorrisdotca/fune-ships/liners";

console.log(liner("star-of-the-seas", "coarse", ["hung-pool"]).triangles);
```
