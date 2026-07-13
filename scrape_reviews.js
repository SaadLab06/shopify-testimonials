const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  const reviewRequests = [];
  page.on('request', req => {
    const url = req.url();
    if (/review|rating|judge|yotpo|loox|okendo|stamped|spr|testimon/i.test(url)) {
      reviewRequests.push({ method: req.method(), url });
    }
  });

  console.log('Navigating to hypershell.tech...');
  await page.goto('https://hypershell.tech/products/hypershell-x', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(5000);

  console.log('Scrolling to reviews section...');
  await page.evaluate(() => {
    const all = document.querySelectorAll('*');
    for (const el of all) {
      const text = el.textContent || '';
      if (text.includes('Customer Reviews') || text.includes('537 reviews') || text.includes('reviews')) {
        el.scrollIntoView({ behavior: 'instant', block: 'start' });
        break;
      }
    }
  });
  await page.waitForTimeout(3000);

  // Dump network requests
  console.log('\n=== Review-related network requests ===');
  reviewRequests.forEach(r => console.log(`${r.method} ${r.url}`));

  // Extract any review-related elements and their classes
  const reviewInfo = await page.evaluate(() => {
    const candidates = document.querySelectorAll('[class*="review" i], [class*="rating" i], [id*="review" i]');
    const classes = new Set();
    candidates.forEach(el => {
      el.classList.forEach(c => classes.add(c));
      if (el.id) classes.add('#' + el.id);
    });
    return Array.from(classes).slice(0, 50);
  });
  console.log('\n=== Review-related classes/IDs ===');
  console.log(reviewInfo);

  // Get full page HTML of review section
  const htmlSnippet = await page.evaluate(() => {
    const reviewContainer = document.querySelector('[class*="review" i], [id*="review" i]');
    return reviewContainer ? reviewContainer.outerHTML.substring(0, 3000) : 'Not found';
  });
  console.log('\n=== Review container HTML (first 3KB) ===');
  console.log(htmlSnippet);

  fs.writeFileSync('e:/Saad/shopify/scrape_probe.json', JSON.stringify({
    reviewRequests,
    reviewInfo,
    htmlSnippet
  }, null, 2));

  await browser.close();
  console.log('\nDone. Probe saved to scrape_probe.json');
})();
