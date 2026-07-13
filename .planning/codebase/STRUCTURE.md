# Codebase Structure

**Analysis Date:** 2026-03-29

## Directory Layout

```
full store files/
├── assets/                 # CSS, JavaScript, images, fonts, vendor code
├── blocks/                 # Reusable block components (product-specific, custom)
├── config/                 # Theme configuration and settings schema
├── layout/                 # Master layout templates (HTML shell)
├── locales/                # Translation strings (i18n files)
├── sections/               # Reusable page sections (70+ components)
├── snippets/               # Reusable utility components and icons (60+ files)
└── templates/              # Page type templates and customer account templates
    └── customers/          # Customer account pages (login, register, orders, addresses)
```

## Directory Purposes

**`assets/`:**
- Purpose: All theme static assets - styles, scripts, images, vendor libraries
- Contains: CSS files (core.css, theme.css, component-specific), JavaScript (theme.js, vendor.js, map-section.js), images (loader GIFs, icons), font files (via preload in theme.liquid)
- Key files:
  - `core.css` - Reset and base styles
  - `theme.css` - Main theme styles
  - `theme.js` - Theme initialization and utilities
  - `custom.css` - Merchant custom CSS
  - Vendor: flickity.min.css, photoswipe.css, delegate.js
- Generated: Some files may be compiled from source (note: liquid versions like `flickity.min.css.liquid` suggest build process)

**`blocks/`:**
- Purpose: Custom block components (content units within sections)
- Contains: AI-generated block templates, custom merchant blocks
- Key files: `ai_gen_block_*.liquid` (auto-generated AI blocks)
- Not directly rendered; referenced within section schema as block types

**`config/`:**
- Purpose: Global theme configuration and settings UI schema
- Contains:
  - `settings_schema.json` - Merchant-facing settings form (fonts, colors, spacing, header cart style)
  - `settings_data.json` - Current merchant settings values (store's saved configuration)
- Note: Do not commit `settings_data.json` as it contains store-specific configuration

**`layout/`:**
- Purpose: Master layout templates that wrap all pages
- Contains: Single file `theme.liquid`
- Key file: `theme.liquid` - HTML doctype, head (metas, fonts, CSS, GA), body structure, global scripts
- Pattern: Acts as HTML5 shell; page content (sections) rendered via `{{ content_for_layout }}`

**`locales/`:**
- Purpose: Translation strings for all UI text
- Contains: JSON files per language (e.g., `en.json`, `fr.json`)
- Usage: Accessed via `{{ 'key.path' | t }}` filter in templates
- Common keys: `general.search.placeholder`, `sections.header.total`, `cart.general.title`

**`sections/`:**
- Purpose: Modular page components; reusable across pages and configurable by merchants
- Contains: 70+ Liquid files, each 2KB-80KB
- Key files:
  - `header.liquid` (72KB) - Main navigation, search, cart, account
  - `footer.liquid` - Footer links, contact, newsletter, social
  - `featured-product.liquid` (58KB) - Product showcase with variants, reviews
  - `product-template.liquid` (71KB) - Full product page structure
  - `collection-template.liquid` (20KB) - Product list, filters, sorting
  - `cart-template.liquid` (11KB) - Shopping cart display
  - `announcement-bar.liquid` (4KB) - Rotating announcement banner
  - And 60+ more (blog, search, gallery, forms, custom sections, etc.)
- Pattern: Each section has inline style/script blocks, Liquid logic, and JSON schema for customization
- Blocks: Some sections support child blocks (e.g., header supports "mega_menu", "category_menu")

**`snippets/`:**
- Purpose: Small, reusable components and utilities
- Contains: 60+ Liquid files, typically 1KB-5KB each
- Icon snippets (30+): `icon.liquid` (main dispatcher), `icon-search.liquid`, `icon-login.liquid`, `icon-cart*.liquid`, `icon-hamburger.liquid`, `icon-close.liquid`, `icon-chevron-*.liquid`, social icons, etc.
- Component snippets:
  - `cart-drawer.liquid` - Sliding sidebar cart
  - `desktop-menu.liquid` - Desktop navigation dropdown rendering
  - `mega-menu.liquid` - Large multi-column menu
  - `categories-menu.liquid` - Category navigation
  - `product-card-item.liquid` - Product card in grid
  - `modal-quick-view.liquid` - Product modal popup
  - `form-status.liquid` - Form success/error messages
- Utility snippets:
  - `css-variables.liquid` - Theme CSS custom properties injected via Liquid
  - `social-meta-tags.liquid` - SEO metatags (OG, Twitter)
  - `bgset.liquid` - Background image responsive utility
  - `breadcrumbs.liquid` - Navigation breadcrumbs
- Pattern: Called via `{% render 'snippet-name' %}` or `{% render 'snippet', param: value %}`

**`templates/`:**
- Purpose: Define page-type layouts by specifying which sections to include
- Contains: JSON schema files for page types, Liquid files for customer accounts
- Page-type JSON templates (35+ files):
  - `product.json` - Product page (single item view)
  - `collection.json` - Collection page (product listing)
  - `cart.json` - Shopping cart page (legacy; modern uses cart drawer)
  - `index.json` - Homepage
  - `page.json` - Generic page template
  - `article.json` - Blog post
  - `blog.json` - Blog listing
  - `search.json` - Search results
  - `list-collections.json` - All collections page
  - Customer account JSON: `page.location.json`, etc.
- Customer account Liquid templates:
  - `customers/account.liquid` - Customer dashboard
  - `customers/login.liquid` - Login form
  - `customers/register.liquid` - Sign up form
  - `customers/order.liquid` - Order detail page
  - `customers/addresses.liquid` - Address book
- AJAX templates:
  - `cart.ajax.liquid` - Cart API endpoint (JSON response)
  - `cart.drawer.liquid` - Cart drawer partial
- Pattern: JSON templates specify section instances; Liquid templates contain custom server-side rendering

## Key File Locations

**Entry Points:**
- `layout/theme.liquid` - Master layout, loaded for all pages
- `sections/header.liquid` - Header included in all page templates (typically in header-group.json)
- `sections/footer.liquid` - Footer included in all page templates
- `templates/product.json` - Product page entry point
- `templates/collection.json` - Collection page entry point
- `templates/index.json` - Homepage entry point

**Configuration:**
- `config/settings_schema.json` - Theme settings UI definition (fonts, colors, spacing, options)
- `config/settings_data.json` - Current store settings values
- `config/header-group.json` - Header section configuration (logo, navigation blocks)
- `config/footer-group.json` - Footer section configuration

**Core Logic:**
- `sections/header.liquid` - Navigation, search, cart, account UI; 1567 lines with schema
- `sections/footer.liquid` - Footer structure; 34KB with schema
- `sections/product-template.liquid` - Product details, variants, reviews; 71KB
- `sections/featured-product.liquid` - Product showcase block; 58KB
- `sections/collection-template.liquid` - Product grid, filters; 20KB

**Testing:**
- No test files detected; Shopify theme testing done via Shopify CLI (theme preview/publish)

## Naming Conventions

**Files:**

- Sections: `kebab-case.liquid` (e.g., `featured-product.liquid`, `announcement-bar.liquid`)
- Snippets: `kebab-case.liquid` (e.g., `icon-search.liquid`, `cart-drawer.liquid`)
- Icons: `icon-{name}.liquid` or `icon{variant}.liquid` (e.g., `icon-hamburger.liquid`, `icon-chevron-down.liquid`)
- Templates: `{page-type}.json` or `{page-type}.liquid` (e.g., `product.json`, `customers/login.liquid`)
- Assets: `{purpose}.{ext}` (e.g., `theme.css`, `core.js`, `flickity.min.css`)
- Blocks: Auto-generated as `ai_gen_block_{id}.liquid`

**Directories:**
- Plural names: `assets`, `sections`, `snippets`, `templates`, `blocks`, `locales`
- Customer-specific: `customers/` subdirectory under templates
- Config: Single `config/` directory

**Liquid Variables:**
- camelCase for local variables: `navigation_menu_handle`, `show_cart_subtotal`, `enable_live_search`
- SCREAMING_SNAKE_CASE for captured content blocks: None observed (used verbatim like `logo_element`, `search_bar`)
- Settings access: `section.settings.{id}` (e.g., `section.settings.logo`, `section.settings.align_logo`)
- CSS class names: kebab-case with `__` (BEM variant) and `--` (modifiers)
  - Examples: `site-header__logo`, `site-header__icons`, `nav-dropdown--floating`, `mobile-nav--open`
- Data attributes: kebab-case (e.g., `data-section-id`, `data-cart-count`, `data-toggle-submenu`)

## Where to Add New Code

**New Feature/Section:**
- Implementation: `sections/{feature-name}.liquid`
  - Include schema JSON at bottom for merchant customization
  - Use captured fragments for reusable HTML blocks
  - Follow BEM naming for CSS classes
  - Add settings for all merchant-configurable values (colors, text, toggles)
- Test: No automated test setup; test via Shopify CLI `theme serve`
- Add to template: Edit relevant `templates/{page-type}.json` to include new section instance

**New Component/Snippet:**
- Implementation: `snippets/{component-name}.liquid`
  - Keep single responsibility (one icon, one card, one menu type)
  - Add Liquid parameter documentation as comments
  - Call via `{% render 'component-name' with param: value %}`
- Usage: Import in section via render tag (no explicit registration needed)

**Utilities:**
- Shared helpers: `snippets/` (no separate utility directory)
- CSS utilities: `assets/core.css` for reset/base, `assets/theme.css` for theme utilities
- JavaScript utilities: `assets/core.js` for shared functions, `assets/theme.js` for theme-specific
- Global CSS variables: Injected by `snippets/css-variables.liquid` (renders CSS custom properties from settings)

**Icons:**
- New icon: Create `snippets/icon-{name}.liquid` with SVG inline
- Usage: Call via `{% render 'icon', icon: '{name}' %}` from section
- Centralized icon management: Modify dispatcher logic in `snippets/icon.liquid` if custom handling needed

**Configuration/Settings:**
- Global settings: Add to `config/settings_schema.json` (appears in Shopify admin Theme Settings)
- Section settings: Add to section's schema property (e.g., line 1350+ in header.liquid)
- Block settings: Add to block definition in section schema (e.g., lines 1458-1560 in header.liquid for mega_menu)
- Access in template: `section.settings.{id}` or `block.settings.{id}`

**Translations:**
- Add string: Edit `locales/en.json` (or other language files)
- Key structure: `{area}.{component}.{property}` (e.g., `sections.header.settings.logo.label`)
- Usage in template: `{{ 'sections.header.settings.logo.label' | t }}`
- Translation interpolation: Use `%{placeholder}` syntax (e.g., `'cart.items_count' | t: count: cart.item_count`)

## Special Directories

**`blocks/`:**
- Purpose: Generated custom block templates
- Generated: Yes (AI-generated blocks present)
- Committed: Likely yes (part of theme source)
- Note: Blocks are defined in section schema; this directory may contain block templates or be auto-populated

**`config/settings_data.json`:**
- Purpose: Store current merchant configuration (what they've set in admin)
- Generated: Yes (by Shopify when merchant saves settings)
- Committed: Usually yes, so store has baseline settings
- Note: May differ between environments (dev/staging/production stores have different values)

**`locales/`:**
- Purpose: Translation management
- Generated: No (manually created JSON)
- Committed: Yes (core translations)
- Note: Shopify admin may override via online editor

**Customer Account Templates (`templates/customers/`):**
- Purpose: Account-specific pages (not part of page builder)
- Generated: No (Shopify-provided templates, customized by theme)
- Committed: Yes (part of theme source)
- Note: These are rendered server-side directly; not via JSON templates

---

*Structure analysis: 2026-03-29*
