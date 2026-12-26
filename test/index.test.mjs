import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyPlot,
  rankPlots,
  measure,
  captionHint,
} from '../dist/index.js';
import { fixture, tiltedPlan } from '../tool/fixtures.mjs';
const plot = fixture('plan'),
  color = fixture('pastel');
test('line drawing and white margins', () => {
  const a = classifyPlot(plot);
  assert.equal(a.category, 'plot');
  assert.ok(a.metrics.monochrome && a.needsReview);
});
test('tilted plan retains tones and detail but loses aligned runs', () => {
  const image = tiltedPlan();
  const upright = classifyPlot(plot);
  const tilted = classifyPlot(image);
  assert.equal(image.width, plot.width);
  assert.equal(image.height, plot.height);
  assert.notDeepEqual(image.data, plot.data);
  assert.ok(tilted.metrics.monochrome);
  assert.equal(tilted.metrics.concentration, 1);
  assert.ok(Math.abs(tilted.metrics.paper - upright.metrics.paper) < 0.01);
  assert.ok(Math.abs(tilted.metrics.ink - upright.metrics.ink) < 0.01);
  assert.ok(tilted.metrics.edges > 0 && tilted.metrics.flat > 0.9);
  assert.ok(tilted.metrics.runs < upright.metrics.runs);
  assert.ok(tilted.metrics.longest < upright.metrics.longest);
  // Rotation can defeat the axis-aligned geometry check; keep it for review.
  assert.equal(tilted.category, 'unknown');
  assert.equal(tilted.needsReview, true);
  assert.ok(tilted.reasons.includes('unclear-geometry'));
  const captioned = classifyPlot(image, '区画図');
  assert.equal(captioned.category, 'plot');
  assert.equal(captioned.needsReview, true);
});
test('pastel fill', () => {
  const a = classifyPlot(color);
  assert.equal(a.category, 'plot');
  assert.equal(a.metrics.monochrome, false);
});
test('a grayscale texture is not line art', () =>
  assert.equal(classifyPlot(fixture('gray'), '区画図').category, 'photo'));
test('dense chromatic texture', () =>
  assert.equal(classifyPlot(fixture('color')).category, 'photo'));
test('a caption cannot manufacture geometry', () =>
  assert.equal(classifyPlot(fixture('empty'), '全体区画図').category, 'blank'));
test('fully transparent input', () =>
  assert.equal(
    classifyPlot({ width: 20, height: 20, data: new Uint8Array(1600) })
      .category,
    'blank',
  ));
test('negative caption wins', () => {
  for (const [label, expected] of [
    ['間 取 り', 'floor'],
    ['区画図・現地案内図', 'map'],
    ['現況写真', 'photo'],
  ])
    assert.equal(classifyPlot(plot, label).category, expected);
});
test('敷地図に含まれる地図と、独立した地図の説明を区別する', () => {
  assert.equal(captionHint('角地の敷地図'), 'plot');
  assert.equal(classifyPlot(plot, '敷地図').category, 'plot');
  assert.equal(captionHint('敷地図・周辺地図'), 'map');
  assert.equal(captionHint('地図'), 'map');
});
test('disclaimer', () =>
  assert.equal(captionHint('区 画 図（現況優先）'), 'plot'));
test('custom vocabulary', () =>
  assert.equal(
    classifyPlot(plot, '周辺環境', { captionHint: () => 'map' }).category,
    'map',
  ));
test('strict mode', () =>
  assert.equal(classifyPlot(plot, '', { threshold: 1 }).category, 'unknown'));
test('stable ranking and identity', () => {
  const items = [
    { image: plot },
    { image: color, caption: '区画図' },
    { image: plot },
    { image: plot, caption: '間取り' },
  ];
  const a = rankPlots(items, (v) => v);
  assert.deepEqual(
    a.map((v) => v.index),
    [1, 0, 2],
  );
  assert.equal(a[0].item, items[1]);
});
test('bad size and limits', () => {
  assert.throws(() => measure({ ...plot, width: 2 }));
  assert.throws(() => measure(plot, { maxPixels: 2 }));
  assert.throws(() => classifyPlot(plot, '', { threshold: NaN }));
});
