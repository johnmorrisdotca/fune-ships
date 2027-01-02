# Changelog

## [Unreleased]

### Added

- A cruising yacht with two sails, a recessed cockpit and a working wheel and rudder. / 2枚の帆、低いコックピット、動く舵輪と舵を備えたクルージングヨットを追加しました。

- A gondola, a sampan, a tea boat, an electric workboat and a harbour ferry, each with a full and a light model. The tea boat and harbour ferry are original designs. / ゴンドラ、サンパン、茶舟、電動作業船、港内フェリーを追加しました。どの船にも詳しいモデルと軽いモデルがあります。茶舟と港内フェリーは独自の設計です。
- The small boats kind (`boat`), with English and Japanese names, descriptions and source notes. / 小型船（`boat`）の種類を追加しました。船の名前、紹介文、出典の説明は英語と日本語で読めます。
- `waterlineOf(id)` gives the height and hull outline for cutting a hole in the water around each new boat. / `waterlineOf(id)` で、新しい船の周りの水面に穴を開けるための高さと船体の輪郭が得られます。
- Named pivots for the oar, scull, motor, wheels, propeller, rudder and doors. / 櫂、櫓、船外機、舵輪、プロペラ、舵、ドアに名前付きの回転中心を設けました。

### Changed

- The demo shows a dash for unknown lengths and scales the ruler to the boats shown. / デモでは全長が不明な船は「—」で示し、表示する船に合わせて目盛りの長さを変えます。

## [0.2.0] - 2026-12-31

### Added

- A cruising yacht with two sails, a recessed cockpit and a working wheel and rudder. / 2枚の帆、低いコックピット、動く舵輪と舵を備えたクルージングヨットを追加しました。

- Every ship's note, and the line on what its model is made from, in Japanese: `noteJa` and `drawnFromJa`. / 船ごとの説明と、モデルを何から作ったかの説明に日本語を加えました（`noteJa`、`drawnFromJa`）。
- A demo with a page for each ship, search and filters, a line-up at one scale, the sources, and code to copy, in English and Japanese, light and dark. / デモを作り直しました。船ごとのページ、検索と絞り込み、同じ縮尺での比較、出典、コピーできるコードがあり、英語と日本語、ライト表示とダーク表示に対応しています。
- A documentation site with guides in English and Japanese, and an example for every export. / 英語と日本語のガイドと、すべてのエクスポートの使用例があるドキュメントサイト。
- Examples for a script tag, an iframe, Node, TypeScript, three.js and Vite, each run against the packed package. / script タグ、iframe、Node、TypeScript、three.js、Vite の使用例。どれも、配布するパッケージで動かして確かめています。

### Changed

- The README has the family's layout, with new pictures for light and dark pages. / README をファミリー共通の構成にし、ライト表示用とダーク表示用の画像を新しくしました。
- The ships, their ids and every call stay as they were in 0.1.0. / 船、id、呼び出し方は 0.1.0 と同じです。

## [0.1.0] - 2026-12-31

- 33 ships in metres: twelve cruise ships, the Titanic, the ferry Gabriella, nine ships that rocket stages land on and ten recovery ships. / 実寸の船33隻。クルーズ客船12隻、タイタニック、フェリーのガブリエラ、ロケットが着地する船9隻、回収船10隻。
- Facts for each ship, with a source for every figure and a line in English and Japanese. / 船ごとのデータ。すべての数字に出典があり、紹介文は英語と日本語の両方です。
- `loadShip` for three.js, with ship's lights, shadows and a light model for the distance. / three.js 用の `loadShip`。船の明かり、影、遠景用の軽いモデルに対応しています。
- The ships' shapes as plain data, without three.js, for pages that draw them their own way. / three.js を使わず自分で描くページのための、形だけのデータ。
- A demo page and an embed page, in English and Japanese. / 英語と日本語のデモページと埋め込み用のページ。
