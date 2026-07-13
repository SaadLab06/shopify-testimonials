const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  const jdgmRequests = [];
  page.on('request', req => {
    const url = req.url();
    if (url.includes('judge.me') || url.includes('jdgm') || url.includes('judgeme')) {
      jdgmRequests.push({ method: req.method(), url, headers: req.headers() });
    }
  });

  const jdgmResponses = {};
  page.on('response', async resp => {
    const url = resp.url();
    if ((url.includes('judge.me') || url.includes('judgeme')) && url.includes('widget')) {
      try {
        const body = await resp.text();
        if (body.includes('review') || body.includes('rating')) {
          jdgmResponses[url] = body.substring(0, 500);
        }
      } catch(e) {}
    }
  });

  console.log('Navigating...');
  await page.goto('https://hypershell.tech/products/hypershell-x', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(3000);

  console.log('Scrolling to full reviews widget...');
  // Scroll through page in steps
  for (let i = 0; i < 10; i++) {
    await page.evaluate(() => window.scrollBy(0, window.innerHeight));
    await page.waitForTimeout(1500);
  }

  // Try to find and scroll to the Judge.me review widget
  await page.evaluate(() => {
    const w = document.querySelector('#judgeme_product_reviews, .jdgm-review-widget');
    if (w) w.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(5000);

  console.log('\n=== Judge.me requests captured ===');
  jdgmRequests.forEach(r => console.log(`${r.method} ${r.url}`));

  console.log('\n=== Judge.me response bodies (first 500 chars each) ===');
  Object.entries(jdgmResponses).forEach(([url, body]) => {
    console.log(`\nURL: ${url}\n${body}\n---`);
  });

  // Extract widget data-id and shop_domain from the page
  const widgetInfo = await page.evaluate(() => {
    const w = document.querySelector('.jdgm-review-widget');
    const b = document.querySelector('.jdgm-preview-badge');
    return {
      reviewWidget: w ? { id: w.getAttribute('data-id'), outerHTML: w.outerHTML.substring(0, 1000) } : null,
      previewBadge: b ? { id: b.getAttribute('data-id'), averageRating: b.querySelector('[data-average-rating]')?.getAttribute('data-average-rating'), total: b.querySelector('[data-number-of-reviews]')?.getAttribute('data-number-of-reviews') } : null,
      shop: window.Shopify?.shop || 'unknown',
      jdgmSettings: window.jdgm_settings || null,
    };
  });
  console.log('\n=== Widget info ===');
  console.log(JSON.stringify(widgetInfo, null, 2));

  fs.writeFileSync('e:/Saad/shopify/jdgm_probe.json', JSON.stringify({
    requests: jdgmRequests,
    responses: jdgmResponses,
    widgetInfo
  }, null, 2));

  await browser.close();
  console.log('\nDone. Saved to jdgm_probe.json');
})();
