# kukakuzu

Rank parcel-plan candidates in Japanese real estate listings

[日本語](README.md) · [Offline demo](docs/index.html) · [Example](example/main.ts) · [MIT](LICENSE)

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

Pass browser ImageData or decoded row-major RGBA bytes. The library has no network or image decoder. Transparent pixels are composited over white. Use `measure` for color fractions and edge statistics, `classifyPlot` for a reviewable decision, or `rankPlots` to retain candidate identity and stable ordering.

Tune threshold (default 0.64), whiteLevel (238), edgeContrast (42), maxPixels (16 million) or captionHint. Returning undefined falls back to the Japanese dictionary. Scores are heuristic. Floor plans and maps can look similar. The tests use synthetic images and cannot establish real listing accuracy. Always review candidates.

Clone the repository and run `npm ci`, `npm test`, `npm run check:examples` and `node example/main.ts` with Node 22.18 or newer. No runtime dependencies. Please include a minimal redistributable fixture with bug reports.
