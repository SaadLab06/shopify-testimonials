/**
 * Fast Judge.me review scraper — hits the widget's JSON API directly.
 * No browser, no pagination clicking — just `fetch` against
 *   https://api.judge.me/reviews/reviews_for_widget
 *
 * Scrapes both Hypershell products, splits by variant, applies per-bucket caps.
 * Expected runtime: ~15 seconds for 500+ reviews.
 *
 * Run: node scrape_fast.js
 */
const fs = require('fs');
const path = require('path');

const OUT_DIR = __dirname;
const SHOP = 'hypershell-tech-global.myshopify.com';
const PRODUCTS = [
  { name: 'hypershell-x',       id: '8772353196268' },
  { name: 'hypershell-x-ultra', id: '9007297888492' },
];
const PER_PAGE = 25; // API caps here; requesting higher is silently clamped.
const CAPS = { go: 359, pro: 320, carbon: 390 }; // ultra & other uncapped

function classify(variantText, sourceProduct) {
  const t = (variantText || '').toLowerCase();
  if (t.includes('ultra')) return 'ultra';
  if (t.includes('carbon')) return 'carbon';
  if (t.includes('pro')) return 'pro';
  if (t.includes('go')) return 'go';
  if (sourceProduct === 'hypershell-x-ultra') return 'ultra';
  return 'other';
}

function decode(s) {
  return (s || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return decode(html.replace(/<[^>]+>/g, ' '));
}

function parseCards(html, sourceProduct) {
  const out = [];
  // Each review is a top-level <div class='jdgm-rev ...' data-review-id='...'>...</div>
  const cardRe = /<div[^>]*class='jdgm-rev[^']*'[^>]*>([\s\S]*?)(?=<div[^>]*class='jdgm-rev[^']*'|<\/div>\s*<\/div>\s*$)/g;
  // Simpler: split on the opening of each review card
  const chunks = html.split(/(?=<div[^>]*class='jdgm-rev\s)/);
  for (const chunk of chunks) {
    if (!/class='jdgm-rev\s/.test(chunk)) continue;

    const idM = chunk.match(/data-review-id='([^']+)'/);
    const verifiedM = chunk.match(/data-verified-buyer='([^']+)'/);
    const productTitleM = chunk.match(/data-product-title='([^']+)'/);
    const ratingM = chunk.match(/class='jdgm-rev__rating'\s+data-score='(\d+)'/);
    const titleM = chunk.match(/<b[^>]*class='jdgm-rev__title'[^>]*>([\s\S]*?)<\/b>/);
    const bodyM = chunk.match(/class='jdgm-rev__body'[^>]*>([\s\S]*?)<\/div>/);
    const authorM = chunk.match(/class='jdgm-rev__author'[^>]*>([\s\S]*?)<\/span>/);
    const locationM = chunk.match(/class='jdgm-rev__location'[^>]*>([\s\S]*?)<\/div>/);
    const countryM = chunk.match(/class='jdgm-rev__location-country-flag-img'[^>]*alt='([^']*)'/);
    const tsM = chunk.match(/class='jdgm-rev__timestamp'[^>]*data-content='([^']*)'/);
    const variantM = chunk.match(/class='jdgm-rev__prod-variant-wrapper'[^>]*>([\s\S]*?)<\/div>/);

    if (!ratingM) continue;

    out.push({
      id: idM ? idM[1] : '',
      rating: parseInt(ratingM[1], 10),
      title: titleM ? decode(titleM[1]) : '',
      body: bodyM ? stripTags(bodyM[1]) : '',
      author: authorM ? stripTags(authorM[1]) : '',
      location: locationM ? stripTags(locationM[1]) : '',
      country: countryM ? decode(countryM[1]) : '',
      date: tsM ? decode(tsM[1]) : '',
      variantText: variantM ? stripTags(variantM[1]) : '',
      parentProduct: productTitleM ? decode(productTitleM[1]) : '',
      sourceProduct,
      verified: verifiedM ? verifiedM[1] === 'true' : false,
    });
  }
  return out;
}

async function fetchPage(productId, page) {
  const url = `https://api.judge.me/reviews/reviews_for_widget?url=${SHOP}&shop_domain=${SHOP}&platform=shopify&page=${page}&per_page=${PER_PAGE}&product_id=${productId}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0',
      'Accept': 'application/json',
      'Referer': 'https://hypershell.tech/',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} on page ${page} for ${productId}`);
  return res.json();
}

function writeJson(filename, data) {
  fs.writeFileSync(path.join(OUT_DIR, filename), JSON.stringify(data, null, 2));
}

(async () => {
  const t0 = Date.now();
  const all = [];
  const seen = new Set();

  for (const product of PRODUCTS) {
    console.log(`\n=== ${product.name} (${product.id}) ===`);
    // First page tells us total_count.
    const first = await fetchPage(product.id, 1);
    const total = first.total_count || 0;
    const totalPages = Math.ceil(total / PER_PAGE);
    console.log(`  total_count: ${total} → ${totalPages} pages at per_page=${PER_PAGE}`);

    const pages = [first];
    // Fetch remaining pages in parallel (bounded concurrency of 5).
    const remaining = [];
    for (let p = 2; p <= totalPages; p++) remaining.push(p);

    const CONCURRENCY = 5;
    for (let i = 0; i < remaining.length; i += CONCURRENCY) {
      const batch = remaining.slice(i, i + CONCURRENCY);
      const results = await Promise.all(batch.map(p => fetchPage(product.id, p).catch(e => ({ _err: e.message, _page: p }))));
      for (const r of results) {
        if (r._err) { console.warn(`  page ${r._page} failed: ${r._err}`); continue; }
        pages.push(r);
      }
      process.stdout.write(`  fetched ${Math.min(i + CONCURRENCY, remaining.length) + 1}/${totalPages}\r`);
    }
    console.log('');

    // Parse and dedupe.
    let productReviews = 0;
    for (const pg of pages) {
      const cards = parseCards(pg.html || '', product.name);
      for (const r of cards) {
        const key = r.id || (r.author + '|' + r.body.substring(0, 80));
        if (seen.has(key)) continue;
        seen.add(key);
        all.push(r);
        productReviews++;
      }
    }
    console.log(`  parsed: ${productReviews} unique reviews`);
  }

  // Split + cap.
  const buckets = { ultra: [], carbon: [], pro: [], go: [], other: [] };
  all.forEach(r => buckets[classify(r.variantText, r.sourceProduct)].push(r));

  const capped = {
    ultra: buckets.ultra,
    carbon: buckets.carbon.slice(0, CAPS.carbon),
    pro: buckets.pro.slice(0, CAPS.pro),
    go: buckets.go.slice(0, CAPS.go),
    other: buckets.other,
  };

  writeJson('reviews-all.json', all);
  writeJson('reviews-ultra.json', capped.ultra);
  writeJson('reviews-carbon.json', capped.carbon);
  writeJson('reviews-pro.json', capped.pro);
  writeJson('reviews-go.json', capped.go);
  writeJson('reviews-other.json', capped.other);

  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`\n═══ DONE in ${dt}s ═══`);
  console.log(`Total unique reviews: ${all.length}`);
  console.log(`\nBy variant (scraped → written after cap):`);
  console.log(`  Ultra:  ${buckets.ultra.length}  →  ${capped.ultra.length}  (cap: none)`);
  console.log(`  Carbon: ${buckets.carbon.length}  →  ${capped.carbon.length}  (cap: ${CAPS.carbon})`);
  console.log(`  Pro:    ${buckets.pro.length}  →  ${capped.pro.length}  (cap: ${CAPS.pro})`);
  console.log(`  Go:     ${buckets.go.length}  →  ${capped.go.length}  (cap: ${CAPS.go})`);
  console.log(`  Other:  ${buckets.other.length}  →  ${capped.other.length}  (cap: none)`);

  const avg = all.length ? (all.reduce((s, r) => s + r.rating, 0) / all.length).toFixed(2) : '0';
  const verified = all.filter(r => r.verified).length;
  console.log(`\nAverage rating: ${avg}`);
  console.log(`Verified: ${verified} / ${all.length}`);
})();
