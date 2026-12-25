# kukakuzu

土地の掲載画像から区画図の候補を絞る

[English](README.en.md) · [デモ](https://takumi-dev.github.io/kukakuzu/) · [動くサンプル](example/main.ts) · [MIT](LICENSE)

## 使い方

GitHub から導入する場合は Git と npm が必要です。サンプルの実行には Node.js 22.18 以降を推奨します。実行時の外部依存はありません。

```sh
npm install github:takumi-dev/kukakuzu#v0.1.0
```

```ts
import { measure, classifyPlot, rankPlots } from 'kukakuzu'

const canvas = document.querySelector('canvas')!
const ctx = canvas.getContext('2d')!
const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
const result = classifyPlot(image, '全体区画図', { threshold: 0.72 })
console.log(result.category, result.score, result.reasons)
console.log(measure(image).monochrome)
const entries = [{ image, caption: '販売区画' }]
rankPlots(entries, x => x, {
  captionHint: text => text === '販売区画' ? 'plot' : undefined
})
```

ブラウザの ImageData または Node.js でデコードした RGBA 配列を受け取ります。画像や説明文の送信はありません。サンプルはすべて合成画像です。

## 組み込み方

- `measure` は白地率、暗部率、有彩色率、濃淡、直線などを返します。白黒だけを知りたい場合は `monochrome`、独自の基準なら `color`（0〜1）を使えます。透明部分は白地に合成します。
- `classifyPlot` は `plot / floor / map / photo / blank / unknown` を返します。説明文が間取り・案内図・現地写真を示す場合はそちらを優先します。説明がない白黒の間取り図と区画図は混同し得ます。傾いた図、手書き、縮小や圧縮が強い画像も苦手です。
- `rankPlots` は候補のみをスコア順に返し、同点なら入力順です。元のオブジェクトと添字を保持します。入力を変更しません。

| オプション | 既定値 | 用途 |
|---|---:|---|
| threshold | 0.64 | 候補として残すしきい値（0〜1） |
| whiteLevel | 238 | 紙面の明るさの下限 |
| edgeContrast | 42 | 境界の濃淡差 |
| maxPixels | 16,000,000 | デコード済み画像の処理上限 |
| captionHint | 組み込み辞書 | 独自の用語。undefined なら標準処理 |

処理時間は画素数、追加メモリは横幅に比例します。スコアは確率ではありません。合成テストでロジックを確認しており、実物件での精度は未計測です。自動削除や土地の価値・法的な境界の判断には使わず、候補の目視確認に使用してください。

## ローカルで試す

リポジトリを取得し、次のコマンドを実行します。デモは [docs/index.html](docs/index.html) を直接開いても動きます。

```sh
npm ci
npm test
npm run check:examples
node example/main.ts
```

不具合の報告には最小の再現例と期待する結果、実行環境を添えてください。公開できるデータだけを使用してください。
