const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' });

  await page.goto('https://hypershell.tech/products/hypershell-x', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(3000);

  // Scroll to reviews
  await page.evaluate(() => {
    const w = document.querySelector('.jdgm-review-widget, #judgeme_product_reviews');
    if (w) w.scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(6000);

  // Scroll more to hydrate the widget
  for (let i = 0; i < 5; i++) {
    await page.evaluate(() => window.scrollBy(0, 300));
    await page.waitForTimeout(800);
  }

  const info = await page.evaluate(() => {
    const widget = document.querySelector('.jdgm-review-widget');
    if (!widget) return { error: 'no widget' };

    // All descendant class names
    const classSet = new Set();
    widget.querySelectorAll('*').forEach(el => {
      el.classList.forEach(c => classSet.add(c));
    });

    // Find possible review containers
    const possibleSelectors = [
      '.jdgm-rev', '.jdgm-review', '.jdgm-rev__row', '.jdgm-rev-widg__review',
      '[data-review-id]', '.jdgm-rev-widg__review', '.jdgm-row-rating'
    ];
    const countsMap = {};
    possibleSelectors.forEach(s => {
      countsMap[s] = widget.querySelectorAll(s).length;
    });

    return {
      widgetClasses: [...widget.classList],
      widgetDataId: widget.getAttribute('data-id'),
      widgetShop: widget.getAttribute('data-shop-domain'),
      numClassNames: classSet.size,
      sampleClasses: [...classSet].filter(c => c.includes('jdgm') || c.includes('rev')).slice(0, 80),
      possibleSelectorCounts: countsMap,
      widgetHTML: widget.outerHTML.substring(0, 8000),
    };
  });

  fs.writeFileSync('e:/Saad/shopify/inspect_jdgm.json', JSON.stringify(info, null, 2));
  console.log('Widget classes:', info.widgetClasses);
  console.log('Data-id:', info.widgetDataId);
  console.log('Shop:', info.widgetShop);
  console.log('Sample review-related classes:', info.sampleClasses);
  console.log('Possible selector counts:', info.possibleSelectorCounts);
  console.log('HTML length saved:', info.widgetHTML.length);

  await browser.close();
})();
