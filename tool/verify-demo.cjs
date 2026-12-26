const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 375, height: 820 },
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) errors.push('External request');
    });
    await page.goto(pathToFileURL('docs/index.html').href);
    await page.waitForFunction(
      () => document.querySelector('#code').value.length > 60,
    );
    const first = await page.locator('#code').inputValue();
    assert.match(await page.locator('#result').innerText(), /候補/);
    // 全画像を実際に判定し、サムネイルと拡大表示の結果が一致するか確認する。
    const buttons = page.locator('#gallery button');
    assert.equal(await buttons.count(), 6);
    const categories = () => page.locator('#gallery small').evaluateAll(
      (items) => items.map((item) => item.dataset.kind),
    );
    const expected = ['plot', 'plot', 'plot', 'plot', 'floor', 'map'];
    assert.deepEqual(await categories(), expected);
    assert.match(await page.innerText('#count'), /4 \/ 6/);
    for (let i = 0; i < expected.length; i++) {
      await buttons.nth(i).click();
      assert.equal(await buttons.nth(i).getAttribute('aria-pressed'), 'true');
      const score = (await buttons.nth(i).locator('small').innerText()).split(' ')[1];
      assert.ok((await page.innerText('#reason')).includes(score));
      assert.equal(await page.locator('#canvas').getAttribute('width'), '840');
    }
    await page.uncheck('#captions');
    assert.deepEqual(await categories(), Array(6).fill('plot'));
    await page.locator('#threshold').fill('100');
    assert.deepEqual(await categories(), Array(6).fill('unknown'));
    await page.locator('#threshold').fill('64');
    await page.check('#captions');
    await buttons.first().click();
    assert.deepEqual(await categories(), expected);
    await page.locator('#caption').fill('間取り');
    assert.equal((await categories())[0], 'floor');
    assert.match(await page.locator('#result').innerText(), /間取り/);
    // アップロードには選択していた販売資料の説明文を引き継がない。
    for (const type of ['jpeg', 'png', 'webp']) {
      const mimeType = 'image/' + type;
      const data = await page.locator('#gallery canvas').first().evaluate(
        (canvas, mime) => canvas.toDataURL(mime), mimeType,
      );
      await page.setInputFiles('#file', {
        name: 'sample.' + type, mimeType,
        buffer: Buffer.from(data.split(',')[1], 'base64'),
      });
      await page.waitForFunction((name) => document.querySelector('#canvas')
        .getAttribute('aria-label') === name, 'sample.' + type);
      assert.equal(await page.inputValue('#caption'), '');
      assert.match(await page.innerText('#result'), /候補/);
    }
    await page.locator('#caption').fill('間取り');
    await page.locator('#mode').selectOption('empty');
    assert.match(await page.locator('#result').innerText(), /白紙/);
    await page.locator('#caption').fill('間取り');
    assert.notEqual(await page.locator('#code').inputValue(), first);
    await page.locator('#copy').click();
    await page.waitForFunction(
      () => document.getElementById('msg').textContent.length > 0,
    );
    await page.locator('#reset').click();
    await page.waitForFunction(
      (first) => document.getElementById('code').value === first,
      first,
    );
    assert.deepEqual(await categories(), expected);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    await page.setViewportSize({ width: 1120, height: 880 });
    await page.screenshot({ path: 'kukakuzu-demo.png', fullPage: true });
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
