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

## 水面に穴を開ける

小型船5隻と港内フェリーでは、`waterlineOf(id)` で水面の高さ、`judged`、メートル単位の `[x, z]` の点列が得られます。最後の点を最初の点につなぎます。詳しいモデルと軽いモデルの輪郭は同じです。ここでは水面の高さを0にします。x軸の周りに回すと平面の第2座標が −z になるので、パスには `-z` を使います。この例の空のグループの代わりに、`loadShip("gondola")` で読み込んだ船の `root` を使ってください。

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

船を動かすときは穴も一緒に動かします。輪郭は船体に沿っているので、櫂や船外機は水に入ります。

## 動く部品と色

`boat.root.getObjectByName("oar")` でゴンドラの櫂を探せます。各部品はそれぞれの回転中心を軸に動きます。作業船とフェリーには `helm` と `propeller` があります。フェリーの舵（`rudder`）はy軸、プロペラはx軸の周りに回します。セーリングヨットの舵輪（`helm`）はx軸、舵（`rudder`）はy軸の周りに回します。

ゴンドラの櫂（`oar`）とサンパンの櫓（`scull`）は、y軸の周りに左右それぞれ25度まで回せます。作業船の船外機（`motor`）は、y軸の周りに左右それぞれ35度まで回せます。プロペラ（`propeller`）は船外機の向きに合わせて、船外機のx軸の周りに回ります。フェリーの左舷のドア（`port-door`）はy軸の周りに+90度、右舷のドア（`starboard-door`）は−90度まで開きます。

ゴンドラの座席やサンパンの船体の色を変えるには、読み込んだ船のメッシュから `boat-cloth` または `sampan-paint` という名前の材質を探して、色を設定します。

## three.js なしで形を使う

`./pieces` には、29隻が単純なデータで入っています。[Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) の着地船も同じ形です。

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
