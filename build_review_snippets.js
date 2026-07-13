/**
 * Reads the scraped Judge.me review JSONs and writes three Liquid partials
 * into "full store files/snippets/":
 *
 *   product-reviews-data-hypershell-x.liquid      (ebx-rv-* markup — product page)
 *   product-reviews-data-hypershell-x-ultra.liquid (ebx-rv-* markup — product page)
 *   loc-reviews-data.liquid                       (reviews-header / review-card markup — location page)
 *
 * Rules:
 *   - Summary always shows the REAL total count (e.g. 520, 66, 586).
 *   - If real total > 100, render at most RENDER_CAP cards (default 60).
 *   - Otherwise render all.
 *   - Cards are sorted by date DESC, ties broken by id for determinism.
 *
 * Run: node build_review_snippets.js
 */
const fs = require('fs');
const path = require('path');

const SRC_DIR = __dirname;
const OUT_DIR = path.join(__dirname, 'full store files', 'snippets');
const RENDER_CAP = 60;
const LOWER_THRESHOLD = 100; // real count > this → apply cap
const INITIAL_VISIBLE = 9;   // cards shown before first "Voir plus"
const BATCH_SIZE = 9;        // cards revealed per click (JS-side, kept in sync in shared script)
const CLAMP_CHARS = 220;     // body length threshold for "Voir plus" inline toggle

function loadJson(name) {
  return JSON.parse(fs.readFileSync(path.join(SRC_DIR, name), 'utf8'));
}

function htmlEscape(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function starStr(rating) {
  const r = Math.max(0, Math.min(5, parseInt(rating, 10) || 0));
  return '&#9733;'.repeat(r) + '&#9734;'.repeat(5 - r);
}

// "2026-04-16 21:40:18 UTC" → Date
function parseReviewDate(s) {
  if (!s) return null;
  const cleaned = s.replace(' UTC', '').replace(' ', 'T') + 'Z';
  const d = new Date(cleaned);
  return isNaN(d.getTime()) ? null : d;
}

// French relative label. "Il" capitalized for location page, "il" lowercase
// passed via the capitalize flag. Thresholds matched to theme's existing strings.
function frenchRelative(dateStr, capitalize) {
  const d = parseReviewDate(dateStr);
  if (!d) return '';
  const now = new Date();
  const sec = Math.max(1, Math.round((now - d) / 1000));
  const min = Math.round(sec / 60);
  const hr = Math.round(min / 60);
  const day = Math.round(hr / 24);
  const wk = Math.round(day / 7);
  const mo = Math.round(day / 30);
  const yr = Math.round(day / 365);
  const prefix = capitalize ? 'Il y a' : 'il y a';
  if (sec < 60) return capitalize ? "À l'instant" : "à l'instant";
  if (min < 60) return `${prefix} ${min} min`;
  if (hr < 24) return `${prefix} ${hr} h`;
  if (day < 14) return `${prefix} ${day} jour${day > 1 ? 's' : ''}`;
  if (day < 60) return `${prefix} ${wk} semaine${wk > 1 ? 's' : ''}`;
  if (day < 365) return `${prefix} ${mo} mois`;
  return `${prefix} ${yr} an${yr > 1 ? 's' : ''}`;
}

function frenchNumber(n, decimals) {
  return Number(n).toFixed(decimals).replace('.', ',');
}

// Map a scraped review to its short model label for location page.
// "Hypershell X Pro" → "X Pro", Ultra source → "X Ultra", else ''.
function modelLabel(r) {
  const t = (r.variantText || '').toLowerCase();
  if (t.includes('ultra') || r.sourceProduct === 'hypershell-x-ultra') return 'X Ultra';
  if (t.includes('carbon')) return 'X Carbon';
  if (t.includes('pro')) return 'X Pro';
  if (t.includes('go')) return 'X Go';
  return '';
}

function summarize(reviews) {
  const count = reviews.length;
  const sum = reviews.reduce((s, r) => s + (parseInt(r.rating, 10) || 0), 0);
  const avg = count ? sum / count : 0;
  const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => { const k = parseInt(r.rating, 10); if (dist[k] !== undefined) dist[k]++; });
  return { count, avg, dist };
}

function sortReviews(list) {
  return list.slice().sort((a, b) => {
    const da = parseReviewDate(a.date);
    const db = parseReviewDate(b.date);
    const ta = da ? da.getTime() : 0;
    const tb = db ? db.getTime() : 0;
    if (ta !== tb) return tb - ta;
    return (a.id || '').localeCompare(b.id || '');
  });
}

function pickRendered(sorted, total) {
  if (total > LOWER_THRESHOLD) return sorted.slice(0, RENDER_CAP);
  return sorted;
}

const VERIF_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

// Shared CSS + JS injected into every generated partial. Defines is-hidden
// scoping, text clamp, toggle button styling, and the two toggle functions.
// The IIFE guard ensures the script registers only once even if multiple
// partials are on the same page.
function sharedStyle() {
  return `<style>
  .ebx-rv-card.is-hidden, .review-card.is-hidden { display: none !important; }
  .rv-clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 5; overflow: hidden; }
  .rv-clamp.is-expanded { -webkit-line-clamp: unset; overflow: visible; }
  .rv-clamp-toggle { display: inline-block; margin-top: 6px; background: none; border: none; padding: 0; color: #307cf9; font: inherit; font-weight: 600; cursor: pointer; }
  .rv-clamp-toggle:hover { text-decoration: underline; }
  .rv-load-more-wrap { text-align: center; padding: 20px 0 4px; }
  .rv-load-more { display: inline-flex; align-items: center; gap: 8px; padding: 12px 28px; background: transparent; border: 1.5px solid #307cf9; border-radius: 10px; color: #307cf9; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; transition: background .15s, color .15s; }
  .rv-load-more:hover { background: #307cf9; color: #fff; }
  .rv-load-more-count { font-weight: 400; opacity: 0.85; }
</style>`;
}

function sharedScript() {
  return `<script>
(function () {
  if (window.__rvEnh) return; window.__rvEnh = true;
  window.rvToggleText = function (btn) {
    var txt = btn.previousElementSibling;
    if (!txt) return;
    var expanded = txt.classList.toggle('is-expanded');
    btn.textContent = expanded ? 'Voir moins' : 'Voir plus';
  };
  window.rvLoadMore = function (listId) {
    var list = document.getElementById(listId);
    if (!list) return;
    var hidden = list.querySelectorAll('.is-hidden');
    var n = 0;
    for (var i = 0; i < hidden.length && n < ${BATCH_SIZE}; i++) { hidden[i].classList.remove('is-hidden'); n++; }
    var remaining = list.querySelectorAll('.is-hidden').length;
    var btn = document.querySelector('[data-rv-target="' + listId + '"]');
    if (btn) {
      var c = btn.querySelector('.rv-load-more-count');
      if (c) c.textContent = remaining;
      if (remaining === 0) btn.style.display = 'none';
    }
  };
})();
</script>`;
}

function clampedBody(body, baseClass) {
  const raw = (body || '').trim();
  const text = htmlEscape(raw);
  if (raw.length <= CLAMP_CHARS) {
    return `<div class="${baseClass}">${text}</div>`;
  }
  return `<div class="${baseClass} rv-clamp">${text}</div>
          <button type="button" class="rv-clamp-toggle" onclick="rvToggleText(this)">Voir plus</button>`;
}

// ────────────────────────────── PRODUCT PAGE (ebx-rv-*) ──────────────────────────────
function renderProductCard(r, idx) {
  const hidden = idx >= INITIAL_VISIBLE ? ' is-hidden' : '';
  const verif = r.verified
    ? `<span class="ebx-rv-card-verif">${VERIF_SVG}Achat v&eacute;rifi&eacute;</span>`
    : '';
  const authorName = htmlEscape(r.author || 'Anonyme');
  const loc = htmlEscape(r.location || r.country || '');
  const locDiv = loc ? `<div class="ebx-rv-card-loc">${loc}</div>` : '';
  const bodyBlock = clampedBody(r.body_fr || r.body || r.title_fr || r.title || '', 'ebx-rv-card-text');
  return `      <div class="ebx-rv-card${hidden}">
        <div class="ebx-rv-card-head">
          <div class="ebx-rv-card-stars">${starStr(r.rating)}</div>
          ${verif}
        </div>
        ${bodyBlock}
        <div class="ebx-rv-card-meta">
          <div><div class="ebx-rv-card-author">${authorName}</div>${locDiv}</div>
          <div class="ebx-rv-card-date">${frenchRelative(r.date, false)}</div>
        </div>
      </div>`;
}

function buildProductHead(reviews, label) {
  const sum = summarize(reviews);
  const pct = n => sum.count ? Math.round((n / sum.count) * 100) : 0;
  return `{%- comment -%} AUTO-GENERATED by build_review_snippets.js — ${label} HEAD: ${sum.count} reviews. Do not edit by hand. {%- endcomment -%}
<div class="ebx-rv-head">
  <div class="ebx-rv-score">
    <div class="ebx-rv-score-big">${frenchNumber(sum.avg, 2)}</div>
    <div class="ebx-rv-score-meta">
      <div class="ebx-rv-score-stars">${starStr(Math.round(sum.avg))}</div>
      <div class="ebx-rv-score-count">${sum.count} avis v&eacute;rifi&eacute;s</div>
      <div class="ebx-rv-score-badge">${VERIF_SVG}Clients authentifi&eacute;s</div>
    </div>
  </div>
  <div class="ebx-rv-dist">
${[5, 4, 3, 2, 1].map(k => `    <div class="ebx-rv-dist-row"><span class="ebx-rv-dist-label">${k} &#9733;</span><div class="ebx-rv-dist-bar"><div class="ebx-rv-dist-fill" style="width:${pct(sum.dist[k])}%"></div></div><span class="ebx-rv-dist-count">${sum.dist[k]}</span></div>`).join('\n')}
  </div>
</div>
`;
}

function buildProductList(reviews, label) {
  const sum = summarize(reviews);
  const sorted = sortReviews(reviews);
  const rendered = pickRendered(sorted, sum.count);
  const listId = `rv-list-${label}`;
  const initiallyHidden = Math.max(0, rendered.length - INITIAL_VISIBLE);
  const moreBtn = initiallyHidden > 0
    ? `<div class="rv-load-more-wrap">
  <button type="button" class="rv-load-more" data-rv-target="${listId}" onclick="rvLoadMore('${listId}')">Voir plus d'avis <span class="rv-load-more-count">${initiallyHidden}</span></button>
</div>`
    : '';
  return `{%- comment -%} AUTO-GENERATED by build_review_snippets.js — ${label} LIST: ${rendered.length} of ${sum.count} rendered. Do not edit by hand. {%- endcomment -%}
${sharedStyle()}
<div class="ebx-rv-list" id="${listId}">
${rendered.map((r, i) => renderProductCard(r, i)).join('\n')}
</div>
${moreBtn}
${sharedScript()}
`;
}

// ────────────────────────────── LOCATION PAGE (review-card / rv-*) ──────────────────────────────
function renderLocationCard(r, idx) {
  const hidden = idx >= INITIAL_VISIBLE ? ' is-hidden' : '';
  const author = htmlEscape(r.author || 'Anonyme');
  const model = modelLabel(r);
  const modelDiv = model ? `          <div class="rc-model">${model}</div>` : '';
  const bodyBlock = clampedBody(r.body_fr || r.body || r.title_fr || r.title || '', 'rc-text');
  return `        <div class="review-card${hidden}">
          <div class="rc-header"><span class="rc-author">${author}</span><span class="rc-stars">${starStr(r.rating)}</span></div>
${modelDiv}
          ${bodyBlock}
          <div class="rc-date">${frenchRelative(r.date, true)}</div>
        </div>`;
}

function buildLocationPartial(reviews, label) {
  const sum = summarize(reviews);
  const sorted = sortReviews(reviews);
  const rendered = pickRendered(sorted, sum.count);
  const pct = n => sum.count ? Math.round((n / sum.count) * 100) : 0;
  const listId = `rv-list-${label}`;
  const initiallyHidden = Math.max(0, rendered.length - INITIAL_VISIBLE);

  const header = `      <div class="reviews-header">
        <div class="rv-score">
          <div class="rs-num">${frenchNumber(sum.avg, 1)}</div>
          <div class="rs-stars">${starStr(Math.round(sum.avg))}</div>
          <div class="rs-count">${sum.count} avis</div>
        </div>
        <div class="rv-bars">
${[5, 4, 3, 2, 1].map(k => `          <div class="rv-bar-row"><span>${k} &#9733;</span><div class="rv-bar-track"><div class="rv-bar-fill" style="width:${pct(sum.dist[k])}%"></div></div><span>${sum.dist[k]}</span></div>`).join('\n')}
        </div>
      </div>`;

  const list = `      <div class="reviews-list" id="${listId}">
${rendered.map((r, i) => renderLocationCard(r, i)).join('\n')}
      </div>`;

  const moreBtn = initiallyHidden > 0
    ? `      <div class="rv-load-more-wrap">
        <button type="button" class="rv-load-more" data-rv-target="${listId}" onclick="rvLoadMore('${listId}')">Voir plus d'avis <span class="rv-load-more-count">${initiallyHidden}</span></button>
      </div>`
    : '';

  return `{%- comment -%} AUTO-GENERATED by build_review_snippets.js — ${label}: ${sum.count} reviews, ${rendered.length} rendered. Do not edit by hand. {%- endcomment -%}
${sharedStyle()}
${header}
${list}
${moreBtn}
${sharedScript()}
`;
}

// ────────────────────────────── MAIN ──────────────────────────────
(function main() {
  if (!fs.existsSync(OUT_DIR)) {
    console.error(`Output directory not found: ${OUT_DIR}`);
    process.exit(1);
  }

  const all = loadJson('reviews-all.json');
  const ultra = loadJson('reviews-ultra.json');
  const hypershellX = all.filter(r => r.sourceProduct === 'hypershell-x');

  const tasks = [
    { file: 'product-reviews-head-hypershell-x.liquid',       body: buildProductHead(hypershellX, 'hypershell-x') },
    { file: 'product-reviews-list-hypershell-x.liquid',       body: buildProductList(hypershellX, 'hypershell-x') },
    { file: 'product-reviews-head-hypershell-x-ultra.liquid', body: buildProductHead(ultra,       'hypershell-x-ultra') },
    { file: 'product-reviews-list-hypershell-x-ultra.liquid', body: buildProductList(ultra,       'hypershell-x-ultra') },
    { file: 'loc-reviews-data.liquid',                        body: buildLocationPartial(all,     'location-all-models') },
  ];

  // Accessory products (3 single-variant items scraped from hypershell.tech)
  const accessoryFiles = [
    { json: 'reviews-battery.json',  label: 'batterie-intelligente-hypershell' },
    { json: 'reviews-aeroflex.json', label: 'kit-hypershell-aeroflex' },
    { json: 'reviews-hub.json',      label: 'hub-de-charge-a-4-ports' },
  ];
  for (const acc of accessoryFiles) {
    const accPath = path.join(SRC_DIR, acc.json);
    if (!fs.existsSync(accPath)) {
      console.warn(`skip accessory: ${acc.json} not found`);
      continue;
    }
    const accReviews = loadJson(acc.json);
    tasks.push({ file: `product-reviews-head-${acc.label}.liquid`, body: buildProductHead(accReviews, acc.label) });
    tasks.push({ file: `product-reviews-list-${acc.label}.liquid`, body: buildProductList(accReviews, acc.label) });
  }

  for (const t of tasks) {
    const outPath = path.join(OUT_DIR, t.file);
    fs.writeFileSync(outPath, t.body);
    const bytes = fs.statSync(outPath).size;
    console.log(`wrote ${t.file}  (${(bytes / 1024).toFixed(1)} KB)`);
  }
  console.log('done.');
})();
