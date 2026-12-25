import { classifyPlot, rankPlots, measure } from 'kukakuzu';
const width = 100,
  height = 80,
  data = new Uint8ClampedArray(width * height * 4).fill(255);
for (let y = 10; y <= 70; y++)
  for (let x = 10; x <= 90; x++)
    if (x === 10 || x === 90 || y === 10 || y === 70 || x === 50)
      data.set([20, 20, 20, 255], 4 * (y * width + x));
const image = { width, height, data };
console.log(measure(image).monochrome);
console.log(classifyPlot(image, '区画図', { threshold: 0.72 }));
const entries = [
  { id: 1, label: '間取り', image },
  { id: 2, label: '分譲地', image },
];
const selected = rankPlots(
  entries,
  (item) => ({ image: item.image, caption: item.label }),
  { captionHint: (label) => (label === '分譲地' ? 'plot' : undefined) },
);
console.log(selected.map((v) => v.item.id));
