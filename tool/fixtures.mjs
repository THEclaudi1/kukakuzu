// Synthetic fixtures. No scanned images, customer files or remote URLs.
export function fixture(mode, size = 160) {
  const data = new Uint8ClampedArray(size * size * 4);
  let seed = 111;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed >>> 24;
  }
  for (let i = 0; i < size * size; i++) {
    const x = i % size,
      y = Math.floor(i / size);
    const frame = x >= 20 && x <= 140 && y >= 24 && y <= 130;
    const stroke =
      frame &&
      (x < 23 ||
        x > 137 ||
        y < 27 ||
        y > 127 ||
        Math.abs(x - 78) < 2 ||
        Math.abs(y - 84) < 2);
    let pixel = stroke
      ? [32, 32, 32]
      : mode === 'pastel' && frame
        ? x < 78
          ? [198, 240, 216]
          : [248, 224, 170]
        : [255, 255, 255];
    if (mode === 'gray') {
      const light = 30 + Math.floor(0.45 * noise() + 0.58 * y);
      pixel = [light, light, light];
    }
    if (mode === 'color') pixel = [noise(), noise(), noise()];
    if (mode === 'empty') pixel = [255, 255, 255];
    data.set([...pixel, 255], 4 * i);
  }
  return { width: size, height: size, data };
}
