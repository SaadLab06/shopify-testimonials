/**
 * Scrapes all Judge.me reviews from hypershell.tech/products/hypershell-x
 * and splits them into 4 JSON files by product variant (Ultra, Carbon, Pro, Go).
 *
 * Output files (in same folder):
 *   reviews-all.json       — all reviews combined
 *   reviews-ultra.json     — variant "Hypershell X Ultra"
 *   reviews-carbon.json    — variant "Hypershell X Carbon"
 *   reviews-pro.json       — variant "Hypershell X Pro"
 *   reviews-go.json        — variant "Hypershell X Go"
 *   reviews-other.json     — anything unclassified (fallback)
 *
 * Run with: node scrape_reviews_by_variant.js
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT_DIR = __dirname;

// Per-variant caps. For hypershell-x we stop paginating once all three caps are met.
// Ultra: no cap — scrape until pagination exhausts (expect ~68 total).
const CAPS = { go: 359, pro: 320, carbon: 390 };

const TARGET_URLS = [
  { url: 'https://hypershell.tech/products/hypershell-x',       product: 'hypershell-x'       },
  { url: 'https://hypershell.tech/products/hypershell-x-ultra', product: 'hypershell-x-ultra' },
];

function classify(variantText, sourceProduct) {
  const t = (variantText || '').toLowerCase();
  if (t.includes('ultra')) return 'ultra';
  if (t.includes('carbon')) return 'carbon';
  if (t.includes('pro')) return 'pro';
  if (t.includes('go')) return 'go';
  if (sourceProduct === 'hypershell-x-ultra') return 'ultra';
  return 'other';
}

function writeJson(filename, data) {
  fs.writeFileSync(path.join(OUT_DIR, filename), JSON.stringify(data, null, 2));
}

(async () => {
  const startTime = Date.now();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();

  const extractReviews = (sourceProduct) => page.evaluate((sourceProduct) => {
    const out = [];
    document.querySelectorAll('.jdgm-rev').forEach(card => {
      const rating = parseInt(card.querySelector('.jdgm-rev__rating')?.getAttribute('data-score') || '0');
      if (!rating) return;
      const title = card.querySelector('.jdgm-rev__title')?.textContent?.trim() || '';
      const body = card.querySelector('.jdgm-rev__body')?.textContent?.trim() || '';
      const author = card.querySelector('.jdgm-rev__author')?.textContent?.trim() || '';
      const location = card.querySelector('.jdgm-rev__location')?.textContent?.trim() || '';
      const flagImg = card.querySelector('.jdgm-rev__location-country-flag-img');
      const country = flagImg?.getAttribute('alt') || '';
      const timestampEl = card.querySelector('.jdgm-rev__timestamp');
      const date = timestampEl?.getAttribute('data-content')?.trim() || timestampEl?.textContent?.trim() || '';
      const variantText = card.querySelector('.jdgm-rev__prod-variant-wrapper')?.textContent?.trim().replace(/\s+/g, ' ') || '';
      const parentProduct = card.getAttribute('data-product-title') || '';
      const verified = card.querySelector('.jdgm-rev__buyer-badge') != null;
      const id = card.getAttribute('data-review-id') || '';
      out.push({ id, rating, title, body, author, location, country, date, variantText, parentProduct, sourceProduct, verified });
    });
    return out;
  }, sourceProduct);

  const all = [];
  const seen = new Set();
  const addUnique = (arr) => {
    let added = 0;
    for (const r of arr) {
      const key = r.id || (r.author + '|' + (r.body || '').substring(0, 80));
      if (seen.has(key)) continue;
      seen.add(key);
      all.push(r);
      added++;
    }
    return added;
  };

  const bucketCounts = () => {
    const c = { ultra: 0, carbon: 0, pro: 0, go: 0, other: 0 };
    for (const r of all) c[classify(r.variantText, r.sourceProduct)]++;
    return c;
  };
  const capsReached = () => {
    const c = bucketCounts();
    return c.go >= CAPS.go && c.pro >= CAPS.pro && c.carbon >= CAPS.carbon;
  };

  for (const target of TARGET_URLS) {
    console.log(`\n=== [${new Date().toISOString()}] Scraping ${target.url} ===`);
    await page.goto(target.url, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForTimeout(4000);

    for (let i = 0; i < 6; i++) {
      await page.evaluate(() => window.scrollBy(0, 600));
      await page.waitForTimeout(700);
    }
    await page.evaluate(() => {
      const w = document.querySelector('.jdgm-review-widget');
      if (w) w.scrollIntoView({ block: 'center' });
    });

    try {
      await page.waitForSelector('.jdgm-rev__rating', { timeout: 30000 });
    } catch (e) {
      console.warn(`Judge.me widget never appeared on ${target.product}. Skipping.`);
      continue;
    }
    await page.waitForTimeout(2000);

    const before = all.length;
    addUnique(await extractReviews(target.product));
    console.log(`[${target.product}] Page 1: +${all.length - before} (total: ${all.length})`);

    const MAX_PAGES = 150;
    let pageNum = 1;
    while (pageNum < MAX_PAGES) {
      pageNum++;
      const result = await page.evaluate(() => {
        const btn = document.querySelector('.jdgm-paginate__next-page');
        if (!btn) return 'no-next';
        if (btn.classList.contains('jdgm-curt') || btn.getAttribute('aria-disabled') === 'true') return 'disabled';
        btn.scrollIntoView({ block: 'center' });
        btn.click();
        return 'clicked';
      });
      if (result !== 'clicked') {
        console.log(`[${target.product}] Stop at page ${pageNum}: ${result}`);
        break;
      }

      await page.waitForSelector('.jdgm-rev-widg__paginate-spinner-wrapper.jdgm-temp-hidden', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1500);

      const added = addUnique(await extractReviews(target.product));
      if (added === 0) {
        console.log(`[${target.product}] Page ${pageNum}: no new. Stopping.`);
        break;
      }
      const c = bucketCounts();
      console.log(`[${target.product}] Page ${pageNum}: +${added} (total: ${all.length}) | pro:${c.pro} carbon:${c.carbon} go:${c.go} ultra:${c.ultra} other:${c.other}`);

      if (target.product === 'hypershell-x' && capsReached()) {
        console.log(`[${target.product}] All variant caps reached (pro>=${CAPS.pro}, carbon>=${CAPS.carbon}, go>=${CAPS.go}). Stopping.`);
        break;
      }

      if (pageNum % 10 === 0) {
        writeJson('reviews-all.json', all);
      }
    }
  }

  await browser.close();

  // Final save + split
  writeJson('reviews-all.json', all);

  const buckets = { ultra: [], carbon: [], pro: [], go: [], other: [] };
  all.forEach(r => buckets[classify(r.variantText, r.sourceProduct)].push(r));

  // Apply per-variant caps (ultra uncapped; write all that were scraped).
  const capped = {
    ultra: buckets.ultra,
    carbon: buckets.carbon.slice(0, CAPS.carbon),
    pro:    buckets.pro.slice(0, CAPS.pro),
    go:     buckets.go.slice(0, CAPS.go),
    other:  buckets.other,
  };

  writeJson('reviews-ultra.json', capped.ultra);
  writeJson('reviews-carbon.json', capped.carbon);
  writeJson('reviews-pro.json', capped.pro);
  writeJson('reviews-go.json', capped.go);
  writeJson('reviews-other.json', capped.other);

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
  console.log(`\n═══ DONE in ${elapsed}s ═══`);
  console.log(`Total unique reviews: ${all.length}`);
  console.log(`\nBy variant (scraped → written after cap):`);
  console.log(`  Ultra:  ${buckets.ultra.length}  →  ${capped.ultra.length}  (cap: none)`);
  console.log(`  Carbon: ${buckets.carbon.length}  →  ${capped.carbon.length}  (cap: ${CAPS.carbon})`);
  console.log(`  Pro:    ${buckets.pro.length}  →  ${capped.pro.length}  (cap: ${CAPS.pro})`);
  console.log(`  Go:     ${buckets.go.length}  →  ${capped.go.length}  (cap: ${CAPS.go})`);
  console.log(`  Other:  ${buckets.other.length}  →  ${capped.other.length}  (cap: none)`);
  const avg = (all.reduce((s, r) => s + r.rating, 0) / all.length).toFixed(2);
  const verified = all.filter(r => r.verified).length;
  console.log(`\nAverage rating: ${avg}`);
  console.log(`Verified purchases: ${verified} / ${all.length}`);
  console.log(`\nFiles written:`);
  ['reviews-all.json', 'reviews-ultra.json', 'reviews-carbon.json', 'reviews-pro.json', 'reviews-go.json', 'reviews-other.json']
    .forEach(f => {
      const size = (fs.statSync(path.join(OUT_DIR, f)).size / 1024).toFixed(1);
      console.log(`  ${f} (${size} KB)`);
    });
})();
