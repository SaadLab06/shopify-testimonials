/**
 * Discovers the Judge.me reviews XHR endpoint used by the widget on hypershell.tech.
 * Runs Playwright once, logs all review-related network requests, then exits.
 */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }).then(c => c.newPage());

  const matches = [];
  page.on('request', (req) => {
    const u = req.url();
    if (/judge\.me|jdgm|reviews_for_widget|reviews\?|api\/.*review/i.test(u)) {
      matches.push({ method: req.method(), url: u });
    }
  });

  const url = 'https://hypershell.tech/products/hypershell-x';
  console.log('Loading', url);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(3000);

  // Scroll to force widget load
  for (let i = 0; i < 8; i++) { await page.evaluate(() => window.scrollBy(0, 600)); await page.waitForTimeout(500); }
  await page.evaluate(() => document.querySelector('.jdgm-review-widget')?.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(4000);

  // Try clicking "next page" to capture the XHR for subsequent pages
  const clicked = await page.evaluate(() => {
    const b = document.querySelector('.jdgm-paginate__next-page');
    if (b && !b.classList.contains('jdgm-curt')) { b.click(); return true; }
    return false;
  });
  if (clicked) await page.waitForTimeout(3000);

  // Also try to read the shop/product info rendered in the widget attrs
  const widgetInfo = await page.evaluate(() => {
    const w = document.querySelector('.jdgm-review-widget');
    return w ? {
      shopDomain: w.getAttribute('data-shop-domain') || w.getAttribute('data-product-shop-domain') || '',
      productId: w.getAttribute('data-product-id') || '',
      reviewCount: w.getAttribute('data-number-of-reviews') || w.getAttribute('data-count') || '',
      attrs: Array.from(w.attributes).map(a => `${a.name}=${a.value}`).slice(0, 20),
    } : null;
  });
  console.log('\nWIDGET INFO:', JSON.stringify(widgetInfo, null, 2));

  console.log('\nMATCHED REQUESTS:');
  for (const m of matches) console.log(`  [${m.method}] ${m.url}`);

  await browser.close();
})();
