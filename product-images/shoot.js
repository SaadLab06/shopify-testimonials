const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 1200 },
    deviceScaleFactor: 2,
  });
  const cards = [
    ['card-decouverte.html', 'decouverte-100.png'],
    ['card-comparatif.html', 'comparatif-150.png'],
  ];
  for (const [html, out] of cards) {
    const url = 'file:///' + path.resolve(__dirname, html).replace(/\\/g, '/');
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600); // let webfont settle
    await page.screenshot({ path: path.resolve(__dirname, out) });
    console.log('saved', out);
  }
  await browser.close();
})();
