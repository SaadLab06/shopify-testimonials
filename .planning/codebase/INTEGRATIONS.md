# External Integrations

**Analysis Date:** 2026-03-29

## APIs & External Services

**Analytics & Tracking:**
- Google Analytics 4 - Tracking and analytics
  - SDK/Client: Google Tag Manager (gtag.js)
  - Tracking ID: `G-T6W3CE4Q3C`
  - Implemented in: `layout/theme.liquid` (lines 4-11)
  - Purpose: Site analytics, user behavior tracking, conversion monitoring

**Font Delivery:**
- Shopify Fonts CDN - Custom font hosting
  - Preconnect: `https://fonts.shopifycdn.com`
  - Implemented in: `layout/theme.liquid` (line 18)
  - Purpose: Font optimization and delivery

## Data Storage

**Databases:**
- Shopify Product Database
  - Connection: Native Shopify API via Liquid
  - Client: Shopify platform
  - Data includes: Products, collections, variants, inventory

- Shopify Customer Database
  - Connection: Native Shopify API via Liquid
  - Customer object access through Liquid (if logged in)
  - Supports: Account pages, order history, address book

- Shopify Cart/Order System
  - Connection: Routes via `routes.cart_url`, `routes.account_url`
  - Implementation: `sections/header.liquid` (lines 487-490)
  - Purpose: Shopping cart management, checkout

**File Storage:**
- Shopify CDN (cdn.shopify.com)
  - Preconnect: `https://cdn.shopify.com`
  - Purpose: Asset delivery (images, CSS, JS)
  - Fallback image support for header: `enable_header_fallback_image` setting

**Caching:**
- Shopify built-in caching - Page and asset caching handled by Shopify platform
- No external caching service configured

## Authentication & Identity

**Auth Provider:**
- Shopify Native Authentication
  - Implementation: Customer account system
  - Routes:
    - Login: `routes.account_login_url`
    - Logout: `routes.account_logout_url`
    - Account: `routes.account_url`
    - Register: `routes.account_register_url`
  - Usage: `sections/header.liquid` (lines 353-376, 487-490, 516-525)
  - Control: `shop.customer_accounts_enabled` conditional rendering

**Account Features:**
- My Orders page - `routes.account_url`
- Address Book - `routes.account_url/addresses`
- Account Settings - `routes.account_url`
- Customer Welcome - Greeting with customer name when logged in

## Currency & Localization

**Localization System:**
- Shopify Localization API - Multi-language and multi-currency support
  - Available languages: bg, cs, da, de, en, es, fi, fr, hr, hu, it, ja, ko, nb, nl, pl, pt, pt_br, ro, ru, sv, th, tr, uk, vi, zh_cn, zh_tw
  - Language selector control: `show_locale_selector` setting
  - Currency selector control: `show_currency_selector` setting
  - Implementation: `sections/header.liquid` (lines 560-597, 736-757, 759-796)

**Translation Files:**
- Locale files in `locales/` directory
- Schema files for each language (e.g., `locales/en.default.schema.json`)
- Theme strings support via `t` Liquid filter

## Monitoring & Observability

**Error Tracking:**
- None detected - No external error tracking service (Sentry, Rollbar, etc.)

**Logs:**
- Shopify Admin error logs - Standard platform monitoring
- No external logging service configured

## CI/CD & Deployment

**Hosting:**
- Shopify Hosting Platform - Full managed hosting
- Custom domain support (implied by store setup)

**CI Pipeline:**
- Shopify CLI - Manual theme deployment
- Shopify Theme Deploy workflow (GitHub integration available but not configured in this theme)

## Environment Configuration

**Required env vars:**
- None - Shopify themes do not use environment variables
- All configuration via Shopify Admin dashboard

**Secrets location:**
- Google Analytics tracking ID: Visible in `layout/theme.liquid` (public, not sensitive)
- API keys/sensitive data: Stored in Shopify Admin, not in theme files

## Theme Settings Structure

**Header Configuration:**
- `align_logo` - Logo position control (left, center, inline)
- `logo` - Store logo image
- `logo_max_width` - Logo sizing
- `main_linklist` - Main navigation menu handle
- `show_top_line_separator` - Top border styling
- `enable_sticky_header` - Sticky header behavior
- `enable_overlap_header` - Header overlap with hero sections
- `show_currency_selector` - Multi-currency support UI
- `show_locale_selector` - Language selector UI

**Cart Configuration:**
- `cart_type` - Cart display method (drawer or page)
- `header_cart_icon_style` - Icon style (cart, bag, etc.)
- `show_header_cart_subtotal` - Display cart subtotal in header
- `cart_show_free_shipping_threshold` - Show free shipping indicator

## Webhooks & Callbacks

**Incoming:**
- None detected - Theme does not process incoming webhooks

**Outgoing:**
- Google Analytics events - Via gtag.js
- Shopify checkout events - Native platform events

---

*Integration audit: 2026-03-29*

**Additional Note:** This is a modern Shopify theme with minimal external integrations. The primary integration is with Google Analytics for tracking. All other functionality (payments, cart, authentication, product catalog) is handled natively by the Shopify platform. No third-party APIs for payment processing (Stripe, PayPal) are directly integrated at the theme level - those are managed through Shopify's payment gateway system.
