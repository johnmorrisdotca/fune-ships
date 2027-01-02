<p align="center"><a href="https://johnmorrisdotca.github.io/fune-ships/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/thumbnail.png" alt="Ships drawn to one scale, seen from the side" width="1200"></picture></a></p>

# Fune Ships <sub>船</sub> — 3D ships for three.js, with sourced facts

**Ships in metres, with a source for every figure. / 船の3Dモデルと、出典のあるデータ。単位はメートルです。**

Large cruise liners, the Titanic, ferries, small boats, the ships that rocket stages land on, and the ships that fetch them: 39 ships as 3D models for three.js. One call brings a ship in, with lights for the night. The facts have no dependencies; `three` is needed only to load a ship.

大型クルーズ客船、タイタニック、フェリー、小型船、ロケットが着地する船、ロケットや宇宙船を回収する船など、39隻を three.js 用の3Dモデルにしました。1回の呼び出しで船を読み込み、夜には明かりをつけられます。データだけなら、ほかのパッケージには依存しません。船を読み込むときだけ `three` が必要です。

[![CI](https://github.com/johnmorrisdotca/fune-ships/actions/workflows/ci.yml/badge.svg)](https://github.com/johnmorrisdotca/fune-ships/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@johnmorrisdotca/fune-ships?color=2f5d4a)](https://www.npmjs.com/package/@johnmorrisdotca/fune-ships)
[![licence](https://img.shields.io/badge/licence-MIT-2f5d4a)](LICENSE)
![dependencies](https://img.shields.io/badge/dependencies-0-2f5d4a)
![TypeScript](https://img.shields.io/badge/TypeScript-types%20included-2f5d4a)

[Play the demo →](https://johnmorrisdotca.github.io/fune-ships/) · [Documentation](https://johnmorrisdotca.github.io/fune-ships/docs/) · [Getting started](docs/guides/getting-started.md) · [API reference](https://johnmorrisdotca.github.io/fune-ships/api.html)

<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/hero-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/hero-desk-light.webp" alt="The demo on a desk: the Titanic at sea in 3D, with a search, kinds and cards to choose a ship beside it" width="640"></picture>
<em>On a desk: choose a ship, turn it, and look at its bow, its stern or its decks.</em>
</p>
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/night-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/night-desk-light.webp" alt="Star of the Seas at dusk in the demo, with its cabins and decks lit" width="640"></picture>
<em>With the lights on: Star of the Seas.</em>
</p>
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/hero-phone-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/hero-phone-light.webp" alt="The demo on a phone, with the Titanic in 3D and the views under it" width="260"></picture>
<em>On a phone, the ship comes first and the choices follow.</em>
</p>

## In 30 seconds / 30秒で始める

```sh
npm install @johnmorrisdotca/fune-ships three
```

```js no-check
import { loadShip } from "@johnmorrisdotca/fune-ships/three";
import url from "@johnmorrisdotca/fune-ships/assets/titanic.glb?url"; // Vite

const ship = await loadShip("titanic", { url });
ship.root.position.y = -ship.water; // the sea is at 0
scene.add(ship.root);
```

A whole page is in [examples/vite](examples/vite), one without a build in [examples/cdn](examples/cdn).

ページ全体の例は [examples/vite](examples/vite) に、ビルドなしの例は [examples/cdn](examples/cdn) にあります。

## Who it is for / こんな人に

- **three.js scenes** — a harbour, a sea or a launch site with ships of the right size. / **three.js で作る人**：港、海、発射場のシーンに、正しい大きさの船を置けます。
- **People who follow rockets** — the ships that stages land on, and the ones that fetch them. / **ロケットが好きな人**：ロケットが着地する船と、回収する船がそろっています。
- **Teachers** — the Titanic beside a cruise ship of today, at one scale. / **先生**：タイタニックと今のクルーズ客船を、同じ縮尺で並べられます。
- **Anyone who needs the figures** — each length and date names its source. / **データを使いたい人**：長さや日付の一つひとつに出典があります。

## Features / できること

- 39 ships [in metres](#whats-in-it--入っているもの). A dash marks a length with no source. / 39隻のモデルはメートル単位です。全長に出典がない場合は「—」で示します。
- [One call](#in-threejs--threejs-で使う) loads a ship and says how deep it stands in the water. / 1回の呼び出しで船を読み込み、水に沈む深さもわかります。
- Windows, lamps and pools that [light up](#lights-for-the-night--夜の明かり) at night. / 夜には窓、照明、プールの明かりがつきます。
- A light model of 140 to 250 KB for the Titanic and the detailed liners [in the distance](#a-ship-far-away--遠くの船). / タイタニックと詳しい客船には、遠景用に140〜250 KBの軽いモデルもあります。
- [Facts with sources](#a-figure-and-its-source--数字とその出典): what no source gives is blank, never guessed. / 出典のあるデータ。出典が見つからない数字は空欄で、推測はしません。
- [Waterline outlines](docs/guides/how-it-is-made.md#a-hole-in-the-water) and light models for the six new boats. / 新しい6隻には[水面での船体の輪郭](docs/guides/ja/how-it-is-made.md#水面に穴を開ける)と軽いモデルがあります。
- [Plain shapes](#the-shapes-without-threejs--threejs-なしで形を使う) for those who draw without three.js. / three.js を使わない人のための、形だけのデータもあります。
- Names, descriptions and notes in English and Japanese. / 名前、紹介文、説明は英語と日本語の両方。

### What's in it / 入っているもの

| id | Length / 全長 | English | 日本語 |
| --- | --- | --- | --- |
| `icon-of-the-seas` | 364.75 m | Icon of the Seas | アイコン・オブ・ザ・シーズ |
| `star-of-the-seas` | 364.83 m | Star of the Seas | スター・オブ・ザ・シーズ |
| `legend-of-the-seas` | 364.84 m | Legend of the Seas | レジェンド・オブ・ザ・シーズ |
| `utopia-of-the-seas` | 362.12 m | Utopia of the Seas | ユートピア・オブ・ザ・シーズ |
| `msc-world-america` | 333.3 m | MSC World America | MSCワールド・アメリカ |
| `msc-euribia` | 331 m | MSC Euribia | MSCエウリビア |
| `carnival-jubilee` | 344.5 m | Carnival Jubilee | カーニバル・ジュビリー |
| `carnival-panorama` | 323 m | Carnival Panorama | カーニバル・パノラマ |
| `norwegian-encore` | 333.44 m | Norwegian Encore | ノルウェージャン・アンコール |
| `norwegian-aqua` | 321.9 m | Norwegian Aqua | ノルウェージャン・アクア |
| `star-princess` | 345.3 m | Star Princess | スター・プリンセス |
| `discovery-princess` | 330 m | Discovery Princess | ディスカバリー・プリンセス |
| `titanic` | 269.06 m | RMS Titanic | タイタニック |
| `gabriella` | 171.2 m | Gabriella | ガブリエラ |
| `ocisly` | 91.44 m | Of Course I Still Love You | Of Course I Still Love You |
| `jrti` | 91.44 m | Just Read the Instructions | Just Read the Instructions |
| `asog` | 91.44 m | A Shortfall of Gravitas | A Shortfall of Gravitas |
| `jrti-2015` | 91.44 m | Just Read the Instructions (2015) | Just Read the Instructions (2015) |
| `jacklyn` | 115.9 m | Jacklyn | Jacklyn |
| `roi` | 121.92 m | Return On Investment | Return On Investment |
| `linghangzhe` | 144 m | Linghangzhe | Linghangzhe |
| `xingji-guihang` | 100 m | Xingji Guihang | Xingji Guihang |
| `tianju` | 140 m | Tianju | Tianju |
| `bob` | 85 m | Bob | Bob |
| `doug` | 85 m | Doug | Doug |
| `shannon` | 49.85 m | Shannon | Shannon |
| `megan` | 52 m | Megan | Megan |
| `ms-tree` | 62.5 m | Ms. Tree | Ms. Tree |
| `ms-chief` | 62.5 m | Ms. Chief | Ms. Chief |
| `youll-thank-me-later` | 79.25 m | You'll Thank Me Later | You'll Thank Me Later |
| `liberty-star` | 53.6 m | Liberty Star | Liberty Star |
| `freedom-star` | 53.6 m | Freedom Star | Freedom Star |
| `harvey-stone` | 64.8 m | Harvey Stone | Harvey Stone |
| `gondola` | 10.84 m | Gondola | ゴンドラ |
| `sampan` | — | Sampan | サンパン |
| `tea-boat` | — | Tea boat | 茶舟 |
| `electric-workboat` | 5.8 m | O’Chaud | オショー |
| `harbour-ferry` | — | Harbour ferry | 港内フェリー |
| `sailing-yacht` | — | Sailing yacht | セーリングヨット |

<table>
<tr>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/drone-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/drone-desk-light.webp" alt="The drone ship Of Course I Still Love You at sea, a black deck with plain rings" width="420"></picture><br><em>Of Course I Still Love You, a landing ship.</em></td>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/bob-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/bob-desk-light.webp" alt="The recovery ship Bob at sea, white and dark blue, with its crane laid over the deck" width="420"></picture><br><em>Bob, which tows drone ships and lifts fairings.</em></td>
</tr>
<tr>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/stern-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/stern-desk-light.webp" alt="The stern of Star of the Seas, with its slides and pools" width="420"></picture><br><em>The stern of Star of the Seas.</em></td>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/gabriella-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/gabriella-desk-light.webp" alt="The ferry Gabriella at sea, white over red" width="420"></picture><br><em>Gabriella. Model by <a href="https://sketchfab.com/FHA_ships">FHA_studios</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, changed.</em></td>
</tr>
<tr>
<td colspan="2"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/line-up-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/line-up-desk-light.webp" alt="The line-up: ships of many lengths seen from the side at one scale, with a ruler of 100 metres" width="640"></picture><br><em>All at one scale, the longest first.</em></td>
</tr>
<tr>
<td colspan="2"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/embed-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/fune-ships/main/docs/images/embed-desk-light.webp" alt="The panel that writes the code to put a ship in your own page, with a preview" width="640"></picture><br><em>Pick a ship and a size, and copy the code.</em></td>
</tr>
</table>

## Use it in your project / プロジェクトで使う

### Install / インストール

```sh
npm install @johnmorrisdotca/fune-ships three
pnpm add @johnmorrisdotca/fune-ships three
yarn add @johnmorrisdotca/fune-ships three
```

### Install under another name / 別の名前でインストールする

```sh
npm install ships@npm:@johnmorrisdotca/fune-ships
```

```ts no-check
import { shipOf } from "ships";
```

### In three.js / three.js で使う

```js no-run
import { loadShip } from "@johnmorrisdotca/fune-ships/three";

const ship = await loadShip("titanic");
ship.root.position.y = -ship.water;
console.log(ship.bounds.max.x); // half her length, in metres
ship.dispose();
```

Metres, y up, the keel at 0, the middle of the ship at x = 0, the bow towards +x and starboard towards +z.

単位はメートル、y軸が上です。船底が0、船の中央が x = 0、船首が +x、右舷が +z の向きです。

| `loadShip` gives / 返すもの | Meaning / 意味 |
| --- | --- |
| `root` | The group to put into your scene / シーンに置くグループ |
| `water` | Metres from the keel to the water / 船底から水面までの高さ（メートル） |
| `bounds` | The box that the ship fills / 船全体を囲む箱 |
| `setLights(on)` | Turns windows, lamps and pools on or off / 窓、照明、プールの明かり |
| `dispose()` | Takes the ship away and frees what it holds / 船を取り除き、メモリーを解放する |

| Option / オプション | Meaning / 意味 |
| --- | --- |
| `detail` | `near`, or `far` for a light model / `near`、または軽い `far` |
| `url` | The model's own address / モデルの URL |
| `lights` | Lights on from the start / 最初から明かりをつける |
| `shadows` | `false` leaves shadows out / `false` で影なし |

### Where the model files are / モデルのファイルの場所

With Vite, import a file's address and pass it as `url`, as in the first example. Without a bundler that hands out addresses, serve the package's `dist/assets` folder yourself and name it once.

Vite では、最初の例のようにファイルの URL を読み込んで `url` に渡します。URL を取得できない環境では、パッケージの `dist/assets` フォルダーを配信し、場所を一度だけ指定します。

```js
import { assetUrl, setAssetBase } from "@johnmorrisdotca/fune-ships/three";

setAssetBase("/ships/");
console.log(assetUrl("titanic")); // /ships/titanic.glb
```

### In React, Vue, Svelte or Angular / React、Vue、Svelte、Angular で使う

There is no element or component: a ship is a three.js group that any page can put into its scene. The demo's [Use it tab](https://johnmorrisdotca.github.io/fune-ships/use/) writes the code for each of the four.

カスタム要素やコンポーネントはありません。船は three.js の Group なので、どのページのシーンにも置けます。デモの[導入方法](https://johnmorrisdotca.github.io/fune-ships/use/?lang=ja)で、4つそれぞれのコードを表示できます。

### In an iframe / iframe で使う

```html
<iframe src="https://johnmorrisdotca.github.io/fune-ships/embed.html?ship=titanic" title="RMS Titanic"
  width="480" height="288" loading="lazy" style="border: 0"></iframe>
```

The address takes `ship`, `view`, `night` and `lang`.

アドレスには `ship`、`view`、`night`、`lang` を指定できます。

## Examples / 使用例

### A figure and its source / 数字とその出典

```js
import { shipOf, SOURCES } from "@johnmorrisdotca/fune-ships";

const { value, source } = shipOf("titanic").sizes["Hull length"];
if (source) console.log(value, SOURCES[source].url); // 269.06, and the page it is from
```

### Ships of one kind / 種類で選ぶ

```js
import { shipsOf } from "@johnmorrisdotca/fune-ships";

for (const { about } of shipsOf("landing")) console.log(about[0], about[1]); // English, Japanese
```

### Lights for the night / 夜の明かり

```js no-run
import { loadShip } from "@johnmorrisdotca/fune-ships/three";

const ship = await loadShip("star-of-the-seas", { lights: true });
ship.setLights(false); // and off again in the morning
```

### A ship far away / 遠くの船

```js
import { fileOf, hasFar } from "@johnmorrisdotca/fune-ships";

const detail = hasFar("titanic") ? "far" : "near";
console.log(fileOf("titanic", detail)); // titanic.far.glb
```

### Credits for a page / ページに載せるクレジット

```js
import { CREDITS } from "@johnmorrisdotca/fune-ships";

for (const { title, author, licence } of CREDITS) console.log(`${title}, ${author}, ${licence}`);
```

A page that shows Gabriella must give this credit.

ガブリエラを表示するページには、このクレジットが必要です。

### The shapes without three.js / three.js なしで形を使う

```js
import { boundsOf, meshOf, piecesOf } from "@johnmorrisdotca/fune-ships/pieces";
import { liner } from "@johnmorrisdotca/fune-ships/liners";

console.log(boundsOf(meshOf(piecesOf("bob"))).max); // 29 ships as plain pieces
console.log(liner("star-of-the-seas", "coarse", ["hung-pool"]).triangles); // a liner, without one of its pools
```

A part that is left out makes room for your own.

外した部分には、自分で作ったものを置けます。

## API

| Import / 読み込み元 | What it holds / 内容 |
| --- | --- |
| `@johnmorrisdotca/fune-ships` | Ships, facts, sources and credits / 船、データ、出典、クレジット |
| `@johnmorrisdotca/fune-ships/three` | `loadShip`, for three.js / three.js 用の `loadShip` |
| `@johnmorrisdotca/fune-ships/pieces` | 29 ships as plain shapes / 単純な形でできた29隻 |
| `@johnmorrisdotca/fune-ships/liners` | Eleven detailed liners as triangles / 詳しい客船11隻の三角形 |
| `@johnmorrisdotca/fune-ships/assets/*` | The model files, `.glb` / モデルのファイル（`.glb`） |

| Call / 呼び出し | What it does / はたらき |
| --- | --- |
| `loadShip(id, options)` | A ship, ready for a scene / シーンに置ける船 |
| `setAssetBase(url)` | Says where the model files are / モデルのファイルの場所を指定する |
| `shipOf(id)` | One ship's record / 1隻の記録 |
| `shipsOf(kind)` | The ships of one kind / 同じ種類の船 |
| `waterOf(id)` | How deep it stands in the water / 水に沈む深さ |
| `waterlineOf(id)` | The height and outline at the water / 水面の高さと船体の輪郭 |

The [full reference](https://johnmorrisdotca.github.io/fune-ships/api.html) has every export. / すべてのエクスポートは [API の一覧](https://johnmorrisdotca.github.io/fune-ships/api.html)（英語）にあります。

## Theming / 見た目の調整

A ship comes in its own colours. Each part is a three.js mesh with a standard material that has a name, so you can change a colour after loading. The sea and the sky are your scene's.

船には、それぞれの色が付いています。各部分は名前付きの標準マテリアルを使った three.js のメッシュなので、読み込んだあとで色を変えられます。海と空は、自分のシーンで用意します。

## Limits / できないこと

- A liner's decks are judged by eye from photographs, not taken from plans. Each ship's `drawnFrom` says what was measured. / 客船の甲板は写真を見て目で判断したもので、図面どおりではありません。何を測ったかは、各船の `drawnFrom` に書いてあります。
- No name, logo, flag or hull artwork is drawn on any ship. / 名前、ロゴ、旗、船体の絵は、どの船にも描いていません。
- Nothing on a ship moves by itself: no waves, no crew, no turning propellers. / 船の上のものは動きません。波、乗組員、回るスクリューはありません。
- Rooms inside the ships are not built. / 船の中の部屋は作っていません。
- The day that nine of the cruise liners first sailed is not looked up yet. / クルーズ客船のうち9隻は、就航した日をまだ調べていません。

## Accessibility / アクセシビリティ

A screen reader cannot see into a canvas, so give it `role="img"` and a label. `shipOf(id)` has a line about each ship in both languages. In the demo, every choice is a button that works from the keyboard, the 3D view takes the arrow keys, nothing moves unless asked, and each page is checked for faults in light and dark.

キャンバスだけでは内容が伝わらないので、`role="img"` とラベルを付けてください。`shipOf(id)` には、船ごとの紹介文が両方の言語で入っています。デモの選択肢はすべて、キーボードで操作できるボタンです。3Dの表示は矢印キーで動かせます。操作しないかぎり、何も動きません。ページはライト表示とダーク表示の両方で確認しています。

## Browser support / 対応ブラウザー

A current browser with WebGL 2, three.js 0.170 or later, and Node 22 or later for scripts.

WebGL 2 に対応した最近のブラウザーと、three.js 0.170 以上が必要です。スクリプトで使う場合は Node 22 以上が必要です。

## Languages / 言語

Every ship has its description and its note in English and Japanese. The demo and the guides switch between the two; add `?lang=ja` to an address.

船の紹介文と説明は、英語と日本語があります。デモとガイドは切り替えられます。アドレスに `?lang=ja` を付けると、日本語で表示します。

## Roadmap / 今後の予定

More ships, and the first sailing of the liners that have none yet. A ship by somebody else goes in only when its maker and its licence are clear.

船を増やし、まだ就航日のない客船の日付も調べる予定です。ほかの人が作った船は、作者とライセンスがはっきりしているものだけを入れます。

## Architecture / 構成

`src/data/` has the facts and their sources. `src/model/` builds the ships made of simple pieces, `src/liners/` the detailed liners and `scripts/detail/` the detailed Titanic. The build turns them into `.glb` files in `dist/assets`, which `src/three.ts` loads. `demo/` is the page and `scripts/site.ts` builds it.

`src/data/` にデータと出典があります。`src/model/` は単純な形でできた船、`src/liners/` は詳しい客船、`scripts/detail/` は詳しいタイタニックを作ります。ビルドで `dist/assets` の `.glb` ファイルになり、`src/three.ts` が読み込みます。`demo/` はページで、`scripts/site.ts` がそれを作ります。

<a name="the-name"></a>

## The name / 名前

船 (*fune*) is Japanese for a ship.

「船」は、水の上を進む乗り物のことです。

## Where it comes from, and where it is used / 由来と使われている場所

The Titanic is measured from the builders' plans printed in 1911. The landing and recovery ships stand to the sizes that their owners give, with their equipment measured from photographs, and were first made for [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets). Gabriella is adapted from [a model by FHA_studios](https://sketchfab.com/3d-models/viking-line-ms-gabriella-19922016-1fae46bf9a0b49fbac0c42e9a0b223b6), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [NOTICE.md](NOTICE.md) says what was changed. Ship names belong to their owners, who have nothing to do with this package.

タイタニックの寸法は、1911年に印刷された造船所の図面から取りました。着地船と回収船の大きさは持ち主が示している数字で、設備は写真から測りました。もとは [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) のために作ったものです。ガブリエラは [FHA_studios のモデル](https://sketchfab.com/3d-models/viking-line-ms-gabriella-19922016-1fae46bf9a0b49fbac0c42e9a0b223b6)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）を変更したものです。変更した点は [NOTICE.md](NOTICE.md) にあります。船の名前はそれぞれの持ち主のもので、持ち主とこのパッケージには関係がありません。

### Used by / 利用例

Nothing yet. / まだありません。

### The family / ファミリー

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Fune Ships is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Fune Ships は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

| Name / 名前 | Description / 説明 | Version | Downloads<br>last month |
| :-- | :-- | :-- | --: |
| **Drawings / 図とイラスト** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/chizu.webp" width="40" align="middle" alt=""> **[Chizu](https://github.com/johnmorrisdotca/chizu)** 地図 | Maps of the world and its regions<br>世界と各地域の地図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chizu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chizu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dougu-sports.webp" width="40" align="middle" alt=""> **[Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports)** 道具 | Sports emblems and gear as SVG<br>SVG のスポーツのエンブレムと用具 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dougu-sports-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dougu-sports-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/fuda-cards.webp" width="40" align="middle" alt=""> **[Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards)** 札 | Frames for collectible cards<br>コレクション用のカード枠 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fuda-cards-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fuda-cards-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/fune-ships.webp" width="40" align="middle" alt=""> **[Fune Ships](https://github.com/johnmorrisdotca/fune-ships)** 船 | Real ships in 3D<br>3Dの本物の船 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fune-ships-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fune-ships-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hako-devices.webp" width="40" align="middle" alt=""> **[Hako Devices](https://github.com/johnmorrisdotca/hako-devices)** 箱 | Computer, phone and console drawings<br>コンピューター、携帯電話、ゲーム機の図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hako-devices-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hako-devices-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hata.webp" width="40" align="middle" alt=""> **[Hata](https://github.com/johnmorrisdotca/hata)** 旗 | Flags as SVG<br>SVG の旗 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hata-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hata-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hito-people.webp" width="40" align="middle" alt=""> **[Hito People](https://github.com/johnmorrisdotca/hito-people)** 人 | Moving 3D people, crowds, swimmers and divers. Not on npm yet.<br>動く3Dの人、群衆、泳ぐ人、ダイバー。npm ではまだ公開していません。 |  |  |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/ikimono-animals.webp" width="40" align="middle" alt=""> **[Ikimono Animals](https://github.com/johnmorrisdotca/ikimono-animals)** 生き物 | Animals in 3D that move. Not on npm yet.<br>3Dで動く生き物。npm ではまだ公開していません。 |  |  |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kamon-crests.webp" width="40" align="middle" alt=""> **[Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests)** 家紋 | Japanese family crests as SVG<br>日本の家紋を SVG で | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-crests-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-crests-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/koyomi-calendars.webp" width="40" align="middle" alt=""> **[Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars)** 暦 | Calendar icons and calendars as SVG<br>SVG のカレンダーアイコンと月間カレンダー | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/koyomi-calendars-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/koyomi-calendars-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kyogijo-stadiums.webp" width="40" align="middle" alt=""> **[Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums)** 競技場 | Sports venues drawn to scale<br>縮尺どおりに描いた競技場 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyogijo-stadiums-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyogijo-stadiums-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/senshu-jerseys.webp" width="40" align="middle" alt=""> **[Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys)** 選手 | Sports jerseys and kits as SVG<br>SVG のスポーツ用ジャージとユニフォーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/senshu-jerseys-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/senshu-jerseys-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/taisen-brackets.webp" width="40" align="middle" alt=""> **[Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets)** 対戦 | Tournament brackets as SVG<br>SVG のトーナメント表 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/taisen-brackets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/taisen-brackets-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tatemono-towers.webp" width="40" align="middle" alt=""> **[Tatemono Towers](https://github.com/johnmorrisdotca/tatemono-towers)** 建物 | Towers and buildings drawn to scale<br>縮尺どおりに描いた塔や建物 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tatemono-towers-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tatemono-towers-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tsumiki-bricks.webp" width="40" align="middle" alt=""> **[Tsumiki Bricks](https://github.com/johnmorrisdotca/tsumiki-bricks)** 積み木 | Animals, houses and pictures in toy bricks. Not on npm yet.<br>おもちゃのブロックの動物、家、絵。npm ではまだ公開していません。 |  |  |
| **Games / ゲーム** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/domino.webp" width="40" align="middle" alt=""> **[Domino](https://github.com/johnmorrisdotca/domino)** ドミノ | Dominoes and Mexican Train<br>ドミノとメキシカントレイン | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/domino-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/domino-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/gunjin.webp" width="40" align="middle" alt=""> **[Gunjin](https://github.com/johnmorrisdotca/gunjin)** 軍人 | Hidden-rank strategy games<br>駒の階級を隠して遊ぶ戦略ゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/gunjin-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/gunjin-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hitotsu.webp" width="40" align="middle" alt=""> **[Hitotsu](https://github.com/johnmorrisdotca/hitotsu)** 一つ | A coloured-card shedding game<br>色つきのカードを出し切るゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hitotsu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hitotsu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/houseki.webp" width="40" align="middle" alt=""> **[Houseki](https://github.com/johnmorrisdotca/houseki)** 宝石 | Gem matching puzzles<br>宝石をそろえるパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/houseki-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/houseki-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jarajara.webp" width="40" align="middle" alt=""> **[Jarajara](https://github.com/johnmorrisdotca/jarajara)** ジャラジャラ | Mahjong tiles as SVG<br>SVG の麻雀牌 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jarajara-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jarajara-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jirai.webp" width="40" align="middle" alt=""> **[Jirai](https://github.com/johnmorrisdotca/jirai)** 地雷 | Minesweeper with no guessing<br>当てずっぽうに頼らず解けるマインスイーパー | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jirai-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jirai-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/karakuri.webp" width="40" align="middle" alt=""> **[Karakuri](https://github.com/johnmorrisdotca/karakuri)** からくり | Eight hyper-casual puzzles<br>手軽に遊べる8種類のパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/karakuri-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/karakuri-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kazu.webp" width="40" align="middle" alt=""> **[Kazu](https://github.com/johnmorrisdotca/kazu)** 数 | Sudoku and other number puzzles<br>ナンプレなどの数字パズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kazu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kazu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/korokoro.webp" width="40" align="middle" alt=""> **[Korokoro](https://github.com/johnmorrisdotca/korokoro)** コロコロ | Dice and their odds<br>ダイスと出目の確率 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korokoro-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korokoro-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kumimoji.webp" width="40" align="middle" alt=""> **[Kumimoji](https://github.com/johnmorrisdotca/kumimoji)** 組み文字 | A fast crossword tile game<br>文字タイルをクロスワードのように並べて速さを競うゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kumimoji-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kumimoji-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kyuubu.webp" width="40" align="middle" alt=""> **[Kyuubu](https://github.com/johnmorrisdotca/kyuubu)** キューブ | A cube puzzle, 2×2 to 7×7<br>回して遊ぶキューブパズル（2×2〜7×7） | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyuubu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyuubu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/meikyuu.webp" width="40" align="middle" alt=""> **[Meikyuu](https://github.com/johnmorrisdotca/meikyuu)** 迷宮 | Mazes on grids of many shapes<br>さまざまな形のマスで作る迷路 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meikyuu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meikyuu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/narabe.webp" width="40" align="middle" alt=""> **[Narabe](https://github.com/johnmorrisdotca/narabe)** 並べ | Abstract board games on one engine<br>一つのエンジンで動くアブストラクトゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/narabe-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/narabe-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/sugoroku.webp" width="40" align="middle" alt=""> **[Sugoroku](https://github.com/johnmorrisdotca/sugoroku)** 双六 | Backgammon and its variants<br>バックギャモンとその派生ルール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sugoroku-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sugoroku-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/suido.webp" width="40" align="middle" alt=""> **[Suido](https://github.com/johnmorrisdotca/suido)** 水道 | A pipe puzzle<br>パイプをつなぐパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/suido-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/suido-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tenka.webp" width="40" align="middle" alt=""> **[Tenka](https://github.com/johnmorrisdotca/tenka)** 天下 | A conquest game on a real map<br>実際の地図で遊ぶ征服ゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tenka-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tenka-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tobiishi.webp" width="40" align="middle" alt=""> **[Tobiishi](https://github.com/johnmorrisdotca/tobiishi)** 飛び石 | Peg solitaire<br>ペグ・ソリティア | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tobiishi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tobiishi-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/toranpu.webp" width="40" align="middle" alt=""> **[Toranpu](https://github.com/johnmorrisdotca/toranpu)** トランプ | Playing cards and solitaire<br>トランプとソリティア | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/toranpu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/toranpu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tsunagi.webp" width="40" align="middle" alt=""> **[Tsunagi](https://github.com/johnmorrisdotca/tsunagi)** 繋ぎ | A connect-the-pairs puzzle<br>線をつなぐ論理パズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tsunagi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tsunagi-d.svg) |
| **Look-ups / 辞典・データ** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/bushu.webp" width="40" align="middle" alt=""> **[Bushu](https://github.com/johnmorrisdotca/bushu)** 部首 | Find a kanji by its parts<br>漢字を部品から探す | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/bushu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/bushu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/darekana.webp" width="40" align="middle" alt=""> **[Darekana](https://github.com/johnmorrisdotca/darekana)** 誰かな | Japanese family names looked up<br>日本の名字を調べる | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/darekana-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/darekana-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jisho.webp" width="40" align="middle" alt=""> **[Jisho](https://github.com/johnmorrisdotca/jisho)** 辞書 | Japanese words and kanji<br>日本語の単語と漢字 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jisho-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jisho-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kinshu.webp" width="40" align="middle" alt=""> **[Kinshu](https://github.com/johnmorrisdotca/kinshu)** 金種 | Currencies, cash and exchange rates<br>通貨、現金、為替レート | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kinshu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kinshu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kotoba.webp" width="40" align="middle" alt=""> **[Kotoba](https://github.com/johnmorrisdotca/kotoba)** 言葉 | Word lists and word-game rules<br>単語リストとことば遊びのルール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kotoba-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kotoba-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kuni.webp" width="40" align="middle" alt=""> **[Kuni](https://github.com/johnmorrisdotca/kuni)** 国 | Countries and their regions<br>世界の国と行政区画 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kuni-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kuni-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/meigen-sports.webp" width="40" align="middle" alt=""> **[Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports)** 名言 | Sports quotations and history<br>スポーツの名言と歴史 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meigen-sports-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meigen-sports-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/nanori.webp" width="40" align="middle" alt=""> **[Nanori](https://github.com/johnmorrisdotca/nanori)** 名乗り | Japanese names for test data<br>テストデータ用の日本人の名前 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/nanori-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/nanori-d.svg) |
| **Text tools / テキストツール** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/address-plus.webp" width="40" align="middle" alt=""> **[Address Plus](https://github.com/johnmorrisdotca/address-plus)** アドレスプラス | Address parsing and formatting<br>住所の解析と整形 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/address-plus-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/address-plus-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dokokana.webp" width="40" align="middle" alt=""> **[Dokokana](https://github.com/johnmorrisdotca/dokokana)** どこかな | Japanese name search<br>日本人の名前の検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dokokana-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dokokana-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hikidashi.webp" width="40" align="middle" alt=""> **[Hikidashi](https://github.com/johnmorrisdotca/hikidashi)** 引き出し | Tools for Japanese text<br>日本語の文章に使える小さなツール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hikidashi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hikidashi-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kirimoji.webp" width="40" align="middle" alt=""> **[Kirimoji](https://github.com/johnmorrisdotca/kirimoji)** 切り文字 | A Japanese word splitter, with readings<br>日本語の文章の分かち書きと読み | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kirimoji-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kirimoji-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/korasiku.webp" width="40" align="middle" alt=""> **[Korasiku](https://github.com/johnmorrisdotca/korasiku)** コラシック | Many terms found in a text at once<br>文章の中の多くの語をまとめて検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korasiku-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korasiku-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/ludishtein.webp" width="40" align="middle" alt=""> **[Ludishtein](https://github.com/johnmorrisdotca/ludishtein)** ルーディシュタイン | The closest word in a list<br>いちばん近い単語の検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/ludishtein-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/ludishtein-d.svg) |
| **Developer tools / 開発ツール** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/rest-in-pieces.webp" width="40" align="middle" alt=""> **[REST in Pieces](https://github.com/spxis/rest-in-pieces)** レスト・イン・ピーシーズ | Seeded test data and REST APIs<br>シード値で再現できるテストデータと REST API | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/rest-in-pieces-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/rest-in-pieces-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/sumilabu-client.webp" width="40" align="middle" alt=""> **[SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client)** スミラブ・クライアント | A ticket and telemetry client<br>チケットとテレメトリーのクライアント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sumilabu-client-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sumilabu-client-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tane.webp" width="40" align="middle" alt=""> **[Tane](https://github.com/johnmorrisdotca/tane)** 種 | Seeded random numbers<br>シード値で再現できる乱数 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tane-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tane-d.svg) |
| **Fonts / フォント** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/asanova.webp" width="40" align="middle" alt=""> **[Asanova](https://github.com/johnmorrisdotca/asanova)** アサノヴァ | A single-case Latin and kana display font<br>欧文大文字とかなの見出し用書体 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/asanova-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/asanova-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dotastra.webp" width="40" align="middle" alt=""> **[Dotastra](https://github.com/johnmorrisdotca/dotastra)** ドタストラ | An alphabet of bars and dots<br>棒と点だけのアルファベットのフォント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dotastra-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dotastra-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kamon-font.webp" width="40" align="middle" alt=""> **[Kamon Font](https://github.com/johnmorrisdotca/kamon-font)** 家紋フォント | Japanese family crests as a font<br>日本の家紋を収録したフォント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-font-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-font-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/michroma-jp.webp" width="40" align="middle" alt=""> **[Microma JP](https://github.com/johnmorrisdotca/michroma-jp)** ミクロマ | A wide Latin and kana display font<br>横長の欧文・かなの見出し用書体 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/michroma-jp-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/michroma-jp-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/moji-editor.webp" width="40" align="middle" alt=""> **[Moji Editor](https://github.com/johnmorrisdotca/moji-editor)** 文字エディター | An open-source glyph editor<br>フォントの字形を描くオープンソースのエディター | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/moji-editor-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/moji-editor-d.svg) |
| **Space Program X** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/chikyu-earth.webp" width="40" align="middle" alt=""> **[Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth)** 地球 | A line-drawn globe<br>線画の地球儀 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chikyu-earth-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chikyu-earth-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hoshi-stars.webp" width="40" align="middle" alt=""> **[Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars)** 星 | Stars, constellations and sky maps<br>恒星、星座、星図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hoshi-stars-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hoshi-stars-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/uchusen-rockets.webp" width="40" align="middle" alt=""> **[Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets)** 宇宙船 | Rocket drawings and 3D views<br>ロケットの図と3D表示 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/uchusen-rockets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/uchusen-rockets-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/wakusei-planets.webp" width="40" align="middle" alt=""> **[Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets)** 惑星 | The Sun, planets and moons<br>太陽、惑星、衛星 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/wakusei-planets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/wakusei-planets-d.svg) |

**This package is Fune Ships.** All the demos share one header and footer and link to each other.

**このパッケージは Fune Ships です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Development / 開発

```sh
pnpm install
pnpm check
pnpm test:demo
pnpm site && pnpm preview
pnpm pictures
```

`pnpm check` runs lint, types, every example, the packed package, the tests with their coverage floor, the guides and this README. `pnpm test:demo` uses the demo in a real browser and checks that it never draws at rest. `pnpm pictures` retakes the pictures above.

`pnpm check` は、lint、型チェック、すべての使用例、配布されるパッケージ、テストとカバレッジの下限、ガイド、この README を確かめます。`pnpm test:demo` は、実際のブラウザーでデモを操作し、何も動いていないときに描き直されないことを確かめます。`pnpm pictures` は上の画像を撮り直します。

## Contributing / 貢献

Open an issue, or read [CONTRIBUTING.md](CONTRIBUTING.md) first if you want to add a ship. Every figure names its source.

問題や提案は issue へどうぞ。船を加えたいときは、先に [CONTRIBUTING.md](CONTRIBUTING.md)（英語）を読んでください。どの数字にも出典が必要です。

## Changes / 変更履歴

See [CHANGELOG.md](CHANGELOG.md).

[CHANGELOG.md](CHANGELOG.md) を見てください。

## Licence / ライセンス

MIT for the code and for every ship but Gabriella, which is CC BY 4.0. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).

コードと、ガブリエラ以外の船は MIT ライセンスです。ガブリエラは CC BY 4.0 です。[LICENSE](LICENSE) と [NOTICE.md](NOTICE.md) を見てください。
