# ExoBoost Testimonials — Deployment Guide

This guide walks through deploying the testimonials system to the ExoBoost Shopify store. Follow the steps in order. Total time: **~30–45 minutes** for the first deploy.

---

## What's in this delivery

**Files (in `full store files/`):**

| Path | Purpose |
|---|---|
| `assets/testimonials.css` | Styles for index page + detail page |
| `assets/testimonials.js` | Scroll reveal (IntersectionObserver) |
| `snippets/testimonial-card.liquid` | Reusable card (grid + detail related strip) |
| `sections/testimonials-index.liquid` | Parent page: banner + featured + grid + CTA |
| `sections/testimonial-article.liquid` | Single testimonial detail page |
| `templates/page.temoignages.json` | Binds "Témoignages" Page → index section |
| `templates/metaobject.testimonial.json` | Binds each testimonial metaobject → detail section |

**URLs after deploy:**
- **Index**: `https://<store>.myshopify.com/pages/temoignages`
- **Detail**: `https://<store>.myshopify.com/metaobjects/testimonial/<handle>` *(default)* or a custom path if configured

---

## Step 1 — Create the metaobject definitions (Shopify admin)

Shopify admin → **Settings** → **Custom data** → **Metaobjects** → **Add definition**.

You will create **3 types** in this order:

### 1A — `testimonial_stat` (sub-type, used inside testimonial)

| Name | Type | Required |
|---|---|---|
| `label` | Single line text | ✓ |
| `value` | Single line text | ✓ |

- **Access**: Storefront → ON (read-only)
- Save definition.

### 1B — `testimonial_phase` (sub-type)

| Name | Type | Required |
|---|---|---|
| `label` | Single line text | ✓ |
| `title` | Single line text | ✓ |
| `body` | Multi-line text | ✓ |
| `kind` | Single line text (validation: list of values `bad`, `good`) | ✓ |

- **Access**: Storefront → ON
- Save.

### 1C — `testimonial` (main type)

Add fields **exactly as listed** (the Liquid accesses fields by these keys):

| Name | Type | Notes |
|---|---|---|
| `name` | Single line text | required |
| `age` | Integer | optional |
| `context` | Single line text | e.g. "retraité", "photographe" |
| `product` | Product reference | optional; links to an ExoBoost product |
| `rating` | Integer | 1–5 validation |
| `kind` | Single line text | values: `video` or `written` |
| `video_url` | URL | YouTube/Vimeo embed link |
| `duration` | Single line text | e.g. `6:42` |
| `thumbnail` | File reference (image) | required for cards |
| `tag` | Single line text | e.g. "X Carbon · Trek" |
| `title` | Single line text | headline on card + hero |
| `excerpt` | Multi-line text | 1–2 sentence card summary |
| `body` | Rich text | full narrative on detail page |
| `stats` | List of metaobject references → `testimonial_stat` | up to 4 used |
| `phases` | List of metaobject references → `testimonial_phase` | 2 used (bad + good) |
| `verdict_quote` | Multi-line text | final quote on detail page |
| `is_featured` | True/False | puts in "À la une" slot |
| `published_at` | Date and time | used for sort order |

- **Access**: Storefront → ON (this is critical — without it, the detail pages 404)
- **URL handle**: leave default; Shopify auto-generates `/metaobjects/testimonial/<handle>`
- Save.

---

## Step 2 — Upload theme files

Drop the 7 files into the **same paths** inside your theme. The easiest way:

**Option A — Shopify CLI**
```bash
cd "full store files"
shopify theme push --theme=<theme-id>
```

**Option B — Manual via admin**
1. Online Store → Themes → Customize → ⋯ → Edit code
2. Upload each file into the matching folder:
   - `assets/testimonials.css`, `assets/testimonials.js`
   - `snippets/testimonial-card.liquid`
   - `sections/testimonials-index.liquid`, `sections/testimonial-article.liquid`
   - `templates/page.temoignages.json`
   - `templates/metaobject.testimonial.json`
3. Save each.

---

## Step 3 — Create the "Témoignages" page

1. Online Store → **Pages** → **Add page**
2. **Title**: `Témoignages`
3. **Handle** (shown on the right): `temoignages` ← important, this must match the template name
4. **Online store**:
   - **Theme template**: select `temoignages` from the dropdown
5. Save.

Page is now live at `/pages/temoignages` but will show empty until testimonials are added.

---

## Step 4 — Seed the first testimonial (smoke test)

1. Settings → Custom data → **Metaobjects** → select `testimonial` type → **Add entry**
2. Fill in the fields:
   - `name`: `Bernard`
   - `age`: `65`
   - `context`: `retraité`
   - `product`: link to an Hypershell product
   - `rating`: `5`
   - `kind`: `video`
   - `duration`: `6:42`
   - `thumbnail`: upload an image
   - `tag`: `Hypershell X Go · Course`
   - `title`: `À 65 ans, j'ai couru un quart d'heure presque sans y penser.`
   - `excerpt`: 1–2 sentences
   - `body`: paste a few paragraphs of rich text (narrative)
   - `is_featured`: **true** (so it appears in the À la une slot)
   - `verdict_quote`: a short final quote
   - `published_at`: today
3. For `stats`: create 4 `testimonial_stat` entries first (3h / 20' / -25% / 1 achat), then attach them to this testimonial.
4. For `phases`: create 2 `testimonial_phase` entries (one `kind=bad`, one `kind=good`), then attach.
5. Save.

---

## Step 5 — Verify

Visit in browser:

1. `/pages/temoignages` — should show banner, À la une, featured card, 1-card grid, CTA
2. Click the featured card — should go to `/metaobjects/testimonial/bernard` (or similar handle)
3. Detail page should show hero, stats bar, body, phases, verdict quote, CTA

**Expected behavior**:
- Scroll-reveal animations fire as you scroll
- Mobile (<900px) switches to single column
- Banner is full-screen (100vh)

**If something's off**, see the Troubleshooting section below.

---

## Step 6 — Theme editor polish

Online Store → Themes → **Customize** → navigate to the Témoignages page.

In the section inspector for `Testimonials Index`:
- Upload the **banner image** (replaces default gray background)
- Tune CTA text, subtitle, counter phrasing
- Adjust per-page count (default 12)

For the **detail page**:
- Template `metaobject.testimonial` is auto-used for every testimonial
- Settings (section tags, CTA text, disclaimer) are **shared across all testimonials** — edit once, applies to all entries
- The CTA title uses `{product}` as a placeholder — Shopify auto-fills with the linked product name

---

## Step 7 — Add navigation link

Online Store → **Navigation** → select the main menu → **Add menu item**:
- Name: `Témoignages`
- Link: Pages → Témoignages

Save.

---

## Step 8 — Seed remaining testimonials

For each new testimonial:
1. (If needed) Create fresh `testimonial_stat` and `testimonial_phase` entries
2. Create the `testimonial` metaobject, linking the sub-entries
3. Mark **one** as `is_featured=true` (others should be false) — only one shows in the À la une slot
4. Save — it appears on the index page within ~1 minute (no cache rebuild required)

**Tip for the marketing team**: Re-use stats like "3h de test continu" across testimonials — create them once, link them from multiple entries.

---

## URL routing — advanced

By default, testimonials live at `/metaobjects/testimonial/<handle>`. If you want cleaner URLs like `/temoignages/<handle>`:

1. Go to the `testimonial` metaobject type definition
2. Find **URL handle** setting
3. Set the URL prefix to `temoignages`
4. Save — URLs update automatically

(Requires Shopify Plus or recent Shopify platform — most stores in 2025+ support this.)

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Index page is blank / 404 | Page template not assigned | Page → set "Theme template" to `temoignages` |
| Featured slot missing even though I marked one as featured | Metaobject storefront access is OFF | Metaobject definition → Access → enable Storefront |
| Detail URL returns 404 | Same as above | Enable Storefront access |
| Stats bar or phases missing on detail | Sub-metaobjects not created / not linked | Create `testimonial_stat` / `testimonial_phase` entries first, then link |
| Rich text body renders as raw HTML/JSON | Field type should be **Rich text**, not Multi-line text | Edit metaobject definition → change field type |
| CSS not loading | File path mismatch | Confirm `assets/testimonials.css` exists at that exact path |
| Fonts look wrong | Instrument Sans not loaded globally | The theme already loads Instrument Sans; no action needed. If you see fallback, check `layout/theme.liquid` for the font include |
| Pagination not showing | Fewer entries than `per_page` | Expected — appears only when >12 entries |
| Banner animations replay every scroll | IntersectionObserver unobserves after first trigger; verify `testimonials.js` is loading | Check DevTools → Network for the script |

---

## Rollback plan

If anything breaks the live site:

1. Go to Online Store → Themes → your theme → **Actions** → **Version history**
2. Restore the last known-good version
3. Investigate the issue in a **duplicated** theme before re-deploying

All 7 new files are additive — removing them can't break existing pages, only the testimonials pages themselves.

---

## Performance notes

- Banner image: upload at **2400px wide max** (the section uses `width: 2400` filter). Avoid >500KB.
- Thumbnails: Shopify automatically serves WebP via `image_url`. Original image ≤1200px wide is plenty.
- Grid is paginated at 12 per page — scales fine to 500+ testimonials without perf issues.
- No external JS libraries. Total added JS payload: ~15 lines.

---

## Next steps (future enhancements)

- **Filter by product / category**: add a filter bar above the grid
- **Related testimonials strip** on the detail page (render `testimonial-card.liquid` snippet with a query for same product)
- **Video embed**: if `kind=video` and `video_url` is set, embed YouTube/Vimeo on detail page
- **Schema.org Review markup**: add JSON-LD for SEO star ratings in search results
- **Admin-friendly URL prefix**: if Shopify allows on your plan, change default `/metaobjects/testimonial/` → `/temoignages/`

---

**Delivered**: 2026-04-21. Contact the developer for changes to Liquid files; the marketing team can add/edit testimonials independently via the Shopify admin.
