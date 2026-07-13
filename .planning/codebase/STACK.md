# Technology Stack

**Analysis Date:** 2026-03-29

## Languages

**Primary:**
- Liquid - Theme templating language
- CSS - Styling and layout
- JavaScript - Client-side interactivity and AJAX functionality

**Secondary:**
- JSON - Configuration and locale data

## Runtime

**Environment:**
- Shopify Theme Platform (server-side rendering)
- Browser (client-side execution)

**Package Manager:**
- Not applicable - Shopify themes do not use npm or package managers
- All dependencies are loaded from Shopify CDN or external services

## Frameworks

**Core:**
- Shopify Liquid Engine - Theme rendering and dynamic content
- jQuery-based utilities - DOM manipulation (via `vendor.js`)
- Flickity - Image carousel library (v2, see `assets/flickity.min.css`)

**Styling:**
- CSS (no preprocessor detected - pure CSS)
- Custom CSS overrides in `assets/custom.css`

**Build/Dev:**
- Shopify CLI (implied - theme structure follows standard Shopify conventions)
- No build process detected (CSS and JS served directly)

## Key Dependencies

**Critical:**
- Shopify Platform APIs - Core store functionality, cart, checkout, customer accounts
  - `routes.cart_url` - Cart page routing
  - `routes.account_url` - Customer account routes
  - `shop.customer_accounts_enabled` - Account feature control

**Frontend Libraries:**
- Flickity (`assets/flickity.min.js`) - Image carousel functionality for product galleries
- Shopify common utilities (`shopify_common.js`) - Provided via Shopify CDN
- Custom form handling utilities in `assets/theme.js`

**Locale & Internationalization:**
- Shopify Liquid localization API (`t` filter) - Multi-language support
- Language/currency selectors via Shopify localization system

## Configuration

**Environment:**
- Theme settings managed via `config/settings_schema.json` and `config/settings_data.json`
- No .env files or environment variables required (uses Shopify admin configuration)

**Build:**
- No build configuration files (webpack, vite, etc.) detected
- CSS and JS served as static assets from `assets/` directory

**Key Configuration Files:**
- `config/settings_schema.json` - Theme customization options (colors, fonts, header layout)
- `config/settings_data.json` - Current theme settings state
- `config/header-group.json` - Header section configuration with logo alignment and menu structure

## Platform Requirements

**Development:**
- Shopify Partner account or development store
- Shopify CLI for local development
- Text editor/IDE
- Git (for theme version control via Shopify GitHub integration)

**Production:**
- Shopify store with active billing plan
- No server-side language requirements (pure Shopify platform)

## Asset Organization

**CSS Assets:**
- `assets/core.css` - Foundation styles
- `assets/theme.css` - Main theme styles (6500+ lines)
- `assets/custom.css` - Custom CSS overrides and modifications
- `assets/collection-page.css` - Collection-specific styling
- `assets/cart-page.css` - Cart page styling
- `assets/component-rating.css` - Rating component styles
- `assets/default-skin.css` - Default component skins
- `assets/flickity.min.css` - Carousel styles
- `assets/gift-card.css` - Gift card page styles
- `assets/map-section.css` - Map integration styles
- `assets/password.css` - Password page styling
- `assets/photoswipe.css` - Image lightbox styles
- `assets/variables.css` - CSS custom properties

**JavaScript Assets:**
- `assets/theme.js` - Main theme JavaScript (5600+ lines)
- `assets/core.js` - Core utilities
- `assets/vendor.js` - Third-party libraries (accounting.js, etc.)
- `assets/ajaxinate.js` - AJAX pagination
- `assets/collection-page.js` - Collection page functionality
- `assets/map-section.js` - Map integration
- `assets/gift-card.js` - Gift card functionality
- `assets/password.js` - Password page functionality
- `assets/dynamic-icon.js` - Dynamic icon handling
- `assets/ie11CustomProperties.min.js` - IE11 polyfills
- `assets/delegate.js` - Event delegation utilities

## Theme Information

**Name:** Pursuit
**Version:** 2.1
**Author:** Mile High Themes
**Documentation:** https://support.milehighthemes.com/article/12-pursuit-theme-introduction-and-documentation

---

*Stack analysis: 2026-03-29*
