/** Row-major RGBA pixels, compatible with browser ImageData. */
export interface Raster {
  width: number;
  height: number;
  data: Uint8ClampedArray | Uint8Array;
}
export type Category = 'plot' | 'floor' | 'map' | 'photo' | 'blank' | 'unknown';
export interface Options {
  /** Minimum brightness for paper, in the range 0 to 255. Defaults to 238. */
  whiteLevel?: number;
  /** Minimum channel change for an edge. Defaults to 42. */
  edgeContrast?: number;
  /** Upper bound on the inspected pixel count. */
  maxPixels?: number;
  /** A structural ranking cutoff from 0 to 1. Defaults to 0.64. */
  threshold?: number;
  /** Add local vocabulary without having to fork the pixel classifier. */
  captionHint?: (
    text: string,
  ) => Exclude<Category, 'blank' | 'unknown'> | undefined;
}
function between(v: number, lo: number, hi: number) {
  if (!Number.isFinite(v) || v < lo || v > hi)
    throw new RangeError('Invalid threshold or pixel count');
  return v;
}
/** Extract geometry and tone statistics with O(width) working memory.
 * Transparent pixels are composited on white paper.
 */
export function measure(image: Raster, options: Options = {}) {
  const { width: w, height: h, data } = image,
    n = w * h;
  const cap = between(options.maxPixels ?? 16000000, 1, 64000000);
  if (
    !Number.isSafeInteger(w) ||
    !Number.isSafeInteger(h) ||
    w < 2 ||
    h < 2 ||
    n > cap ||
    data.length !== n * 4 ||
    data.BYTES_PER_ELEMENT !== 1
  )
    throw new RangeError('Invalid RGBA dimensions');
  const white = between(options.whiteLevel ?? 238, 1, 255),
    edge = between(options.edgeContrast ?? 42, 1, 255);
  let paper = 0,
    dark = 0,
    color = 0,
    flat = 0,
    weak = 0,
    strong = 0,
    runs = 0,
    longest = 0;
  const bins = new Uint32Array(32);
  const previous = new Uint8Array(w),
    vertical = new Uint32Array(w);
  const hNeed = Math.max(5, Math.ceil(w / 9)),
    vNeed = Math.max(5, Math.ceil(h / 9));
  // A long aligned contrast edge is more useful than a high count of isolated edges.
  for (let y = 0; y < h; y++) {
    let last = 0,
      horizontal = 0;
    for (let x = 0; x < w; x++) {
      const i = 4 * (y * w + x),
        alpha = data[i + 3]! / 255;
      const r = data[i]!,
        g = data[i + 1]!,
        b = data[i + 2]!;
      const tone = Math.round(
        255 + (0.2126 * r + 0.7152 * g + 0.0722 * b - 255) * alpha,
      );
      const saturation = (Math.max(r, g, b) - Math.min(r, g, b)) * alpha;
      bins[tone >> 3] = bins[tone >> 3]! + 1;
      if (tone >= white && saturation < 18) paper++;
      if (tone <= 95) dark++;
      if (saturation >= 18) color++;
      const dx = x ? Math.abs(tone - last) : 0,
        dy = y ? Math.abs(tone - previous[x]!) : 0;
      const diff = Math.max(dx, dy);
      if (diff <= 4) flat++;
      else if (diff < edge) weak++;
      else strong++;
      horizontal = dy >= edge ? horizontal + 1 : 0;
      vertical[x] = dx >= edge ? vertical[x]! + 1 : 0;
      if (horizontal === hNeed) runs++;
      if (vertical[x] === vNeed) runs++;
      longest = Math.max(longest, horizontal / w, vertical[x]! / h);
      last = tone;
      previous[x] = tone;
    }
  }
  const concentration =
    [...bins]
      .sort((a, b) => b - a)
      .slice(0, 4)
      .reduce((a, b) => a + b, 0) / n;
  return {
    paper: paper / n,
    ink: dark / n,
    color: color / n,
    flat: flat / n,
    texture: weak / n,
    edges: strong / n,
    longest,
    runs,
    concentration,
    monochrome: color / n <= 0.015,
  };
}
export type Metrics = ReturnType<typeof measure>;
/** Read common Japanese real estate captions. Negative context overrides a plot label. */
export function captionHint(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '');
  if (/間取|参考プラン|平面図|建物プラン/.test(s)) return 'floor';
  // 「敷地図」の末尾は地図扱いせず、別に記載された地図の説明は優先する。
  if (/案内図|(?:^|[^敷])地図|周辺図|アクセスマップ|位置図/.test(s)) return 'map';
  if (/現地写真|現況写真|外観|内観|前面道路写真|航空写真/.test(s))
    return 'photo';
  if (
    /区画図|土地図|敷地図|地形図|測量図|分筆図|全体区画|区割図|画地図/.test(s)
  )
    return 'plot';
  return undefined;
}
export interface Assessment {
  category: Category;
  score: number;
  metrics: Metrics;
  reasons: readonly string[];
  /** A plot candidate can still be a map or another diagram. */
  needsReview: boolean;
}
/** Rank a possible parcel plan without uploading image data.
 * @example
 * const pixels = new Uint8Array(64 * 64 * 4)
 * classifyPlot({width:64,height:64,data:pixels},'区画図')
 */
export function classifyPlot(
  image: Raster,
  caption = '',
  options: Options = {},
): Assessment {
  const m = measure(image, options),
    hint = options.captionHint?.(caption) ?? captionHint(caption);
  const threshold = between(options.threshold ?? 0.64, 0, 1);
  const reasons: string[] = [];
  // Score is a ranking heuristic. A caption alone must never turn a blank scan into a plan.
  const finish = (
    category: Category,
    score: number,
    reason: string,
  ): Assessment => ({
    category,
    score,
    metrics: m,
    reasons: [...reasons, reason],
    needsReview: category === 'plot' || category === 'unknown',
  });
  if (m.flat === 1 || m.paper === 1) return finish('blank', 0, 'no-detail');
  if (hint && hint !== 'plot') return finish(hint, 0, 'caption-' + hint);
  if (m.flat < 0.4 || m.texture > 0.48 || m.edges > 0.42)
    return finish('photo', 0, 'continuous-tone');
  if (m.edges < 0.0002 || Math.min(image.width, image.height) < 12)
    return finish('unknown', 0, 'insufficient-detail');
  let score = 0;
  function add(condition: boolean, weight: number, reason: string) {
    if (condition) {
      score += weight;
      reasons.push(reason);
    }
  }
  add(m.flat >= 0.77, 0.19, 'flat-fills');
  add(m.concentration >= 0.84, 0.14, 'limited-tones');
  add(m.runs >= 3, 0.2, 'aligned-edges');
  add(m.paper > 0.3, 0.09, 'white-margin');
  add(m.edges >= 0.001 && m.edges <= 0.2, 0.14, 'line-density');
  add(m.ink >= 0.002 && m.ink <= 0.4, 0.09, 'dark-ink');
  add(hint === 'plot', 0.15, 'caption-plot');
  score = Math.round(score * 100) / 100;
  if (m.runs < 2 && hint !== 'plot')
    return finish('unknown', score, 'unclear-geometry');
  return score >= threshold
    ? finish('plot', score, 'candidate')
    : finish('unknown', score, 'below-threshold');
}
/** Keep the original object and its index. No input is sorted in place. */
export function rankPlots<T>(
  items: readonly T[],
  read: (item: T) => { image: Raster; caption?: string },
  options: Options = {},
) {
  return items
    .map((item, index) => {
      const { image, caption } = read(item);
      return { item, index, ...classifyPlot(image, caption, options) };
    })
    .filter((v) => v.category === 'plot')
    .sort((a, b) => b.score - a.score || a.index - b.index);
}
