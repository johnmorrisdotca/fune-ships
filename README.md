<h1 align="center">Fune Ships <sub>船</sub></h1>

<p align="center"><strong>3D ships for three.js: large cruise liners, the Titanic, a ferry, rocket landing ships and recovery ships.</strong><br>
33 ships in real metres, each with its facts and where every figure is from.</p>

<p align="center" lang="ja"><strong>three.jsで使える3Dの船。大型クルーズ客船、タイタニック、フェリー、ロケット着地船、回収船。</strong><br>
33隻すべてが実寸（メートル）で、データの一つひとつに出典があります。</p>

<p align="center"><a href="https://johnmorrisdotca.github.io/fune-ships/"><strong>Open the demo →</strong></a> · <a href="https://johnmorrisdotca.github.io/fune-ships/?lang=ja"><strong>デモを開く →</strong></a></p>

<p align="center"><img alt="RMS Titanic at sea, with four buff funnels and two masts." src="docs/images/titanic.jpg" width="820"></p>

## One minute / 1分で試す

```sh
npm install @johnmorrisdotca/fune-ships three
```

```js
import { loadShip } from '@johnmorrisdotca/fune-ships/three';
import url from '@johnmorrisdotca/fune-ships/assets/titanic.glb?url'; // Vite

const ship = await loadShip('titanic', { url });
ship.root.position.y = -ship.water; // the sea is at 0
scene.add(ship.root);

ship.setLights(true); // for the night
```

A whole page is in [examples/vite](examples/vite). In the [demo](https://johnmorrisdotca.github.io/fune-ships/) you can choose a ship and copy the code for React, Vue, Svelte, Angular or an iframe.

ページ全体の例は [examples/vite](examples/vite) にあります。[デモ](https://johnmorrisdotca.github.io/fune-ships/?lang=ja)で船を選び、React、Vue、Svelte、Angular、iframe用のコードをコピーできます。

**Without a bundler that hands out addresses,** serve the package's `dist/assets` folder yourself and name it once: `setAssetBase('/ships/')`. Then `loadShip('titanic')` finds its file.

**ファイルのURLを取得できない環境では、** `dist/assets` フォルダーを配信し、`setAssetBase('/ships/')` を一度呼びます。その後は `loadShip('titanic')` だけで読み込めます。

## The ships / 船の一覧

| Kind | Ships |
| --- | --- |
| Cruise ships / クルーズ客船 | `icon-of-the-seas` `star-of-the-seas` `legend-of-the-seas` `utopia-of-the-seas` `msc-world-america` `msc-euribia` `carnival-jubilee` `carnival-panorama` `norwegian-encore` `norwegian-aqua` `star-princess` `discovery-princess` |
| Ocean liner / 定期客船 | `titanic` |
| Ferry / フェリー | `gabriella` |
| Rocket landing ships / ロケット着地船 | `ocisly` `jrti` `asog` `jrti-2015` `jacklyn` `roi` `linghangzhe` `xingji-guihang` `tianju` |
| Recovery ships / 回収船 | `bob` `doug` `shannon` `megan` `ms-tree` `ms-chief` `youll-thank-me-later` `liberty-star` `freedom-star` `harvey-stone` |

<p align="center"><img alt="The open stern of Star of the Seas, with slides and pools." src="docs/images/star-of-the-seas.jpg" width="410"> <img alt="The drone ship Of Course I Still Love You, a black deck with plain rings." src="docs/images/ocisly.jpg" width="410"></p>

Every model is in metres, with the keel at y = 0, the middle of the ship at x = 0, the bow towards +x and starboard towards +z.

どのモデルも単位はメートルです。船底が y = 0、船の中央が x = 0、船首が +x、右舷が +z の向きです。

## Load a ship / 船を読み込む

`loadShip(id, options)` gives back a ship:

| | Meaning | 意味 |
| --- | --- | --- |
| `root` | the group to put into your scene | シーンに置くグループ |
| `water` | metres from the keel to the water | 船底から水面までの高さ（メートル） |
| `bounds` | the box that the ship fills | 船全体を囲む箱 |
| `setLights(on)` | turns windows, lamps and pools on or off | 窓、照明、プールの明かり |
| `dispose()` | takes the ship away and frees what it holds | 船を取り除き、メモリーを解放する |

| Option | Meaning | 意味 |
| --- | --- | --- |
| `detail` | `near`, or `far` for a light model in the distance | `near`、または遠景用の軽い `far` |
| `url` | the model's own address | モデルのURL |
| `lights` | lights on from the start | 最初から明かりをつける |
| `shadows` | `false` leaves shadows out | `false` で影なし |

The Titanic and the detailed liners have a light model of 140 to 250 KB. The others have one model for both.

タイタニックと細かい客船には140〜250 KBの軽いモデルもあります。ほかの船のモデルは1種類です。

## Facts / データ

```js
import { shipOf, shipsOf, SOURCES, waterOf } from '@johnmorrisdotca/fune-ships';

const { value, source } = shipOf('titanic').sizes['Hull length'];
console.log(value, SOURCES[source].url); // 269.06, and the page it is from

shipsOf('landing').map(ship => ship.about); // a line in English and one in Japanese
```

A figure that no source gives is blank, never guessed. `waterOf(id)` says whether its height is a sourced draught or judged by eye for a scene.

出典のない値は空欄のままで、推測はしません。`waterOf(id)` では、水面の高さが出典のある喫水か、見た目で決めた値かがわかります。

## The shapes themselves / 形のデータ

Neither entry needs three.js. / どちらも three.js は不要です。

- `@johnmorrisdotca/fune-ships/pieces`: 23 ships as plain data. `piecesOf(id)` gives the pieces, and `meshOf(pieces)` their triangles. [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) draws its landing ships from the same shapes. / 23隻を単純なデータで表したもの。`piecesOf(id)` が部品、`meshOf(pieces)` が三角形です。
- `@johnmorrisdotca/fune-ships/liners`: the eleven detailed liners. `liner('star-of-the-seas', 'fine', ['hung-pool'])` leaves a part out, so that your scene can put its own there. / 細かい客船11隻。部品を外して、自分のシーンのものに置き換えられます。

## Good to know / ご注意

- What is measured and what is judged by eye is written in each ship's `drawnFrom`. A liner's decks are judged from photographs, not taken from plans. / 実測か見た目かは、各船の `drawnFrom` に書いてあります。客船のデッキは写真を見て作ったもので、図面どおりではありません。
- No names, logos, flags or hull artworks are drawn. This package is not affiliated with any ship's owner. / 船名、ロゴ、旗、船体の絵は描いていません。船の所有会社とは関係ありません。

## Licence / ライセンス

The code and the models made by it are [MIT](LICENSE). **Gabriella is an adapted work under [CC BY 4.0](LICENSES/CC-BY-4.0.txt):** a page that shows this ship must name its maker. The words to use are in `CREDITS` and in [NOTICE.md](NOTICE.md).

コードと、コードで作ったモデルは[MIT](LICENSE)です。**ガブリエラだけは[CC BY 4.0](LICENSES/CC-BY-4.0.txt)の作品を改変したものです。** この船を表示するページには作者の表示が必要です。表示用の文は `CREDITS` と [NOTICE.md](NOTICE.md) にあります。
