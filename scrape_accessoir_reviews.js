/**
 * Scrapes Judge.me reviews from the 3 hypershell.tech accessory product pages
 * and writes one JSON per accessory:
 *
 *   reviews-battery.json   — Intelligent Battery       (handle: batterie-intelligente-hypershell)
 *   reviews-aeroflex.json  — AeroFlex Kit              (handle: kit-hypershell-aeroflex)
 *   reviews-hub.json       — 4-Port Charging Hub       (handle: hub-de-charge-a-4-ports)
 *
 * Run: node scrape_accessoir_reviews.js
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT_DIR = __dirname;

const TARGETS = [
  {
    url: 'https://hypershell.tech/products/intelligent-battery?variant=46103183622380',
    out: 'reviews-battery.json',
    sourceProduct: 'intelligent-battery',
    shopifyHandle: 'batterie-intelligente-hypershell',
  },
  {
    url: 'https://hypershell.tech/products/aeroflex-kit?variant=46103182934252',
    out: 'reviews-aeroflex.json',
    sourceProduct: 'aeroflex-kit',
    shopifyHandle: 'kit-hypershell-aeroflex',
  },
  {
    url: 'https://hypershell.tech/products/4-port-charging-hub?variant=46347271176428',
    out: 'reviews-hub.json',
    sourceProduct: '4-port-charging-hub',
    shopifyHandle: 'hub-de-charge-a-4-ports',
  },
];

function writeJson(filename, data) {
  fs.writeFileSync(path.join(OUT_DIR, filename), JSON.stringify(data, null, 2));
}

(async () => {
  const startTime = Date.now();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();

  const extractReviews = (sourceProduct) =>
    page.evaluate((sourceProduct) => {
      const out = [];
      document.querySelectorAll('.jdgm-rev').forEach((card) => {
        const rating = parseInt(
          card.querySelector('.jdgm-rev__rating')?.getAttribute('data-score') || '0'
        );
        if (!rating) return;
        const title = card.querySelector('.jdgm-rev__title')?.textContent?.trim() || '';
        const body = card.querySelector('.jdgm-rev__body')?.textContent?.trim() || '';
        const author = card.querySelector('.jdgm-rev__author')?.textContent?.trim() || '';
        const location = card.querySelector('.jdgm-rev__location')?.textContent?.trim() || '';
        const flagImg = card.querySelector('.jdgm-rev__location-country-flag-img');
        const country = flagImg?.getAttribute('alt') || '';
        const timestampEl = card.querySelector('.jdgm-rev__timestamp');
        const date =
          timestampEl?.getAttribute('data-content')?.trim() ||
          timestampEl?.textContent?.trim() ||
          '';
        const variantText =
          card
            .querySelector('.jdgm-rev__prod-variant-wrapper')
            ?.textContent?.trim()
            .replace(/\s+/g, ' ') || '';
        const parentProduct = card.getAttribute('data-product-title') || '';
        const verified = card.querySelector('.jdgm-rev__buyer-badge') != null;
        const id = card.getAttribute('data-review-id') || '';
        out.push({
          id,
          rating,
          title,
          body,
          author,
          location,
          country,
          date,
          variantText,
          parentProduct,
          sourceProduct,
          verified,
        });
      });
      return out;
    }, sourceProduct);

  for (const target of TARGETS) {
    console.log(`\n=== [${new Date().toISOString()}] Scraping ${target.url} ===`);
    const all = [];
    const seen = new Set();
    const addUnique = (arr) => {
      let added = 0;
      for (const r of arr) {
        const key = r.id || r.author + '|' + (r.body || '').substring(0, 80);
        if (seen.has(key)) continue;
        seen.add(key);
        all.push(r);
        added++;
      }
      return added;
    };

    try {
      await page.goto(target.url, { waitUntil: 'domcontentloaded', timeout: 120000 });
    } catch (e) {
      console.warn(`Failed to load ${target.url}: ${e.message}`);
      writeJson(target.out, []);
      continue;
    }
    await page.waitForTimeout(4000);

    for (let i = 0; i < 8; i++) {
      await page.evaluate(() => window.scrollBy(0, 700));
      await page.waitForTimeout(700);
    }
    await page.evaluate(() => {
      const w = document.querySelector('.jdgm-review-widget');
      if (w) w.scrollIntoView({ block: 'center' });
    });

    try {
      await page.waitForSelector('.jdgm-rev__rating', { timeout: 30000 });
    } catch (e) {
      console.warn(`Judge.me widget never appeared on ${target.sourceProduct}. Writing empty file.`);
      writeJson(target.out, []);
      continue;
    }
    await page.waitForTimeout(2000);

    addUnique(await extractReviews(target.sourceProduct));
    console.log(`[${target.sourceProduct}] Page 1: ${all.length} reviews`);

    const MAX_PAGES = 80;
    let pageNum = 1;
    while (pageNum < MAX_PAGES) {
      pageNum++;
      const result = await page.evaluate(() => {
        const btn = document.querySelector('.jdgm-paginate__next-page');
        if (!btn) return 'no-next';
        if (
          btn.classList.contains('jdgm-curt') ||
          btn.getAttribute('aria-disabled') === 'true'
        )
          return 'disabled';
        btn.scrollIntoView({ block: 'center' });
        btn.click();
        return 'clicked';
      });
      if (result !== 'clicked') {
        console.log(`[${target.sourceProduct}] Stop at page ${pageNum}: ${result}`);
        break;
      }
      await page
        .waitForSelector('.jdgm-rev-widg__paginate-spinner-wrapper.jdgm-temp-hidden', {
          timeout: 15000,
        })
        .catch(() => {});
      await page.waitForTimeout(1500);

      const added = addUnique(await extractReviews(target.sourceProduct));
      if (added === 0) {
        console.log(`[${target.sourceProduct}] Page ${pageNum}: no new. Stopping.`);
        break;
      }
      console.log(`[${target.sourceProduct}] Page ${pageNum}: +${added} (total: ${all.length})`);
    }

    writeJson(target.out, all);
    const avg = all.length
      ? (all.reduce((s, r) => s + r.rating, 0) / all.length).toFixed(2)
      : '0';
    console.log(
      `[${target.sourceProduct}] DONE: ${all.length} reviews, avg ${avg}, written to ${target.out}`
    );
  }

  await browser.close();
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
  console.log(`\n═══ ALL DONE in ${elapsed}s ═══`);
})();
