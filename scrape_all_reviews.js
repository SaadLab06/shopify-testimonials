const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  const allReviews = [];

  console.log('Navigating...');
  await page.goto('https://hypershell.tech/products/hypershell-x', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(4000);

  // Scroll to hydrate widget
  for (let i = 0; i < 6; i++) {
    await page.evaluate(() => window.scrollBy(0, 600));
    await page.waitForTimeout(800);
  }
  await page.evaluate(() => {
    const w = document.querySelector('.jdgm-review-widget');
    if (w) w.scrollIntoView({ block: 'center' });
  });

  // Wait for .jdgm-rev to actually appear
  try {
    await page.waitForSelector('.jdgm-rev__rating', { timeout: 30000 });
  } catch(e) {
    console.log('Timed out waiting for reviews to appear.');
    await browser.close();
    return;
  }
  await page.waitForTimeout(2000);

  const extractReviews = async () => {
    return await page.evaluate(() => {
      const reviews = [];
      const cards = document.querySelectorAll('.jdgm-rev');
      cards.forEach(card => {
        const ratingEl = card.querySelector('.jdgm-rev__rating');
        const rating = ratingEl ? parseInt(ratingEl.getAttribute('data-score') || '0') : 0;
        const title = card.querySelector('.jdgm-rev__title')?.textContent?.trim() || '';
        const body = card.querySelector('.jdgm-rev__body')?.textContent?.trim() || '';
        const author = card.querySelector('.jdgm-rev__author')?.textContent?.trim() || '';
        const location = card.querySelector('.jdgm-rev__location')?.textContent?.trim() || '';
        const flagImg = card.querySelector('.jdgm-rev__location-country-flag-img');
        const country = flagImg?.getAttribute('alt') || flagImg?.getAttribute('title') || '';
        const timestampEl = card.querySelector('.jdgm-rev__timestamp');
        const date = timestampEl?.getAttribute('data-content')?.trim() || timestampEl?.textContent?.trim() || '';
        const variantEl = card.querySelector('.jdgm-rev__prod-variant-wrapper');
        const productTitle = variantEl ? variantEl.textContent.trim().replace(/\s+/g, ' ') : '';
        const parentProduct = card.getAttribute('data-product-title') || '';
        const verified = card.querySelector('.jdgm-rev__buyer-badge') != null;
        const reviewId = card.getAttribute('data-review-id') || '';
        if (rating > 0 && (body || title)) {
          reviews.push({ id: reviewId, rating, title, body, author, location, country, date, productTitle, parentProduct, verified });
        }
      });
      return reviews;
    });
  };

  // Page 1
  let reviews = await extractReviews();
  console.log(`Page 1: ${reviews.length} reviews`);
  allReviews.push(...reviews);

  let pageNum = 1;
  const maxPages = 150;
  while (pageNum < maxPages) {
    pageNum++;

    const clickResult = await page.evaluate(() => {
      const nextBtn = document.querySelector('.jdgm-paginate__next-page');
      if (!nextBtn) return { status: 'no-next' };
      if (nextBtn.classList.contains('jdgm-curt') || nextBtn.getAttribute('aria-disabled') === 'true') return { status: 'disabled' };
      nextBtn.scrollIntoView({ block: 'center' });
      nextBtn.click();
      return { status: 'clicked', href: nextBtn.getAttribute('href') };
    });

    if (clickResult.status !== 'clicked') {
      console.log(`Stop at page ${pageNum}: ${clickResult.status}`);
      break;
    }

    // Wait for spinner
    try {
      await page.waitForSelector('.jdgm-rev-widg__paginate-spinner-wrapper:not(.jdgm-temp-hidden)', { timeout: 3000 }).catch(() => {});
      await page.waitForSelector('.jdgm-rev-widg__paginate-spinner-wrapper.jdgm-temp-hidden', { timeout: 15000 }).catch(() => {});
    } catch(e) {}
    await page.waitForTimeout(2000);

    const newReviews = await extractReviews();
    const existingIds = new Set(allReviews.map(r => r.id).filter(Boolean));
    const existingKeys = new Set(allReviews.map(r => (r.author || '') + '|' + (r.body || '').substring(0, 80)));

    const uniqueNew = newReviews.filter(r => {
      if (r.id && existingIds.has(r.id)) return false;
      const key = (r.author || '') + '|' + (r.body || '').substring(0, 80);
      return !existingKeys.has(key);
    });

    if (uniqueNew.length === 0) {
      console.log(`Page ${pageNum}: no new reviews. Stopping.`);
      break;
    }
    allReviews.push(...uniqueNew);
    console.log(`Page ${pageNum}: +${uniqueNew.length} (total: ${allReviews.length})`);

    // Incremental save every 10 pages so progress survives interruption
    if (pageNum % 10 === 0) {
      fs.writeFileSync('e:/Saad/shopify/reviews_data.json', JSON.stringify(allReviews, null, 2));
    }

    if (allReviews.length >= 537) {
      console.log('Reached 537+!');
      break;
    }
  }

  console.log(`\n=== Total unique reviews: ${allReviews.length} ===`);
  fs.writeFileSync('e:/Saad/shopify/reviews_data.json', JSON.stringify(allReviews, null, 2));

  console.log('\nSample reviews:');
  allReviews.slice(0, 3).forEach((r, i) => {
    console.log(`\n${i+1}. [${r.rating}★] ${r.title || '(no title)'}\n   by ${r.author} | ${r.country} | ${r.date}\n   ${r.body.substring(0, 200)}...`);
  });

  await browser.close();
})();
