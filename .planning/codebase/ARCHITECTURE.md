# Architecture

**Analysis Date:** 2026-03-29

## Pattern Overview

**Overall:** Shopify Liquid Template System (Modular Section-Based Architecture)

**Key Characteristics:**
- Server-side rendering using Shopify Liquid templating language
- Modular sections system with reusable, configurable blocks
- Three-layer component hierarchy: Layout → Sections → Snippets
- JSON configuration-driven UI (sections, blocks, presets, settings)
- Data-driven from Shopify's merchant store (products, collections, customers)
- No client-side framework abstraction; assets are plain JavaScript and CSS

## Layers

**Layout Layer (HTML Shell):**
- Purpose: Wraps entire theme with global structure, scripts, styles, and metadata
- Location: `layout/theme.liquid`
- Contains: Document head, font loading, Google Analytics, script/CSS includes, main content outlet
- Depends on: CSS (core.css, theme.css), JavaScript bundles, font system
- Used by: All templates and pages

**Section Layer (Content Containers):**
- Purpose: Reusable, configurable page components that define content structure and UI
- Location: `sections/*.liquid` (70+ sections for product display, cart, footer, header, etc.)
- Contains: HTML markup, Liquid logic, embedded CSS styles, schema definitions for customization
- Depends on: Snippets, settings (from schema), Shopify Liquid filters/objects
- Used by: Templates, other sections via includes, theme.json configuration
- Examples: `sections/header.liquid` (72KB, 1567 lines), `sections/footer.liquid`, `sections/featured-product.liquid`

**Snippet Layer (Reusable Components):**
- Purpose: Small, focused, reusable UI units and utilities
- Location: `snippets/*.liquid` (60+ snippets)
- Contains: Icon SVGs, cart drawer, menus, product cards, utility functions
- Depends on: Nothing (can be called by sections/templates)
- Used by: Sections, templates, other snippets via `{% render %}` calls
- Examples: `snippets/icon.liquid`, `snippets/icon-search.liquid`, `snippets/cart-drawer.liquid`

**Template Layer (Page Types):**
- Purpose: Maps Shopify page types (product, collection, cart, search, customer accounts) to UI
- Location: `templates/*.json` (JSON schema files) and `templates/customers/*.liquid` (customer pages)
- Contains: Section instances, preset configurations specific to page type
- Depends on: Sections configured in JSON
- Used by: Shopify storefront rendering engine

**Block Subsystem (Dynamic Content Units):**
- Purpose: Optional child components within sections that allow merchants to add/remove content blocks
- Location: Defined within section schema; rendered in section template
- Contains: Custom block types (e.g., "mega_menu", "category_menu" in header)
- Examples: Header blocks for mega-menu configuration, product template blocks for variant options

## Data Flow

**Page Rendering Flow:**

1. **Request**: Customer requests a page (e.g., `/products/item-name`)
2. **Route Resolution**: Shopify determines template type (product, collection, etc.)
3. **Template Load**: Correct JSON template loaded from `templates/` (e.g., `templates/product.json`)
4. **Section Rendering**: Template specifies sections to render; each section processes:
   - Settings from `templates/[type].json` (merchant-configured values)
   - Blocks from `templates/[type].json` (dynamic content instances)
   - Shopify store data via Liquid objects (product, collection, cart, customer)
5. **Snippet Inclusion**: Sections render snippets via `{% render %}` calls
6. **Asset Loading**: CSS/JS injected from `assets/` during layout render
7. **Output**: Rendered HTML sent to browser; JavaScript attachs interactivity

**State Management:**
- **Server-side state**: Liquid variables, captured section data, localization (language, currency)
- **Client-side state**: Cart (via localStorage and API), modals (DOM classes), navigation states (aria-expanded)
- **Persistent state**: Cart items (Shopify backend), customer data (via customer object), settings (via settings JSON)

## Header Architecture (Special Focus)

The header demonstrates the section-block-snippet hierarchy:

**Header Section (`sections/header.liquid`):**
- 1567 lines, highly configurable
- Supports 3 logo alignment modes: left, center, inline
- Configurable top navigation line with email/phone contact info
- Settings control: logo image, max width, sticky behavior, search filters, currency/locale selectors
- Blocks system: merchant can add "mega_menu" or "category_menu" blocks
- Contains captured fragments for modular rendering: `logo_element`, `search_bar`, `header_cart_icon`

**Icon Positioning (Left Alignment Mode):**
When `section.settings.align_logo == 'left'`:
```
[Logo] | [Main Navigation] | [Search] [Cart] [Menu] [Account]
```

Structure in header.liquid (lines 476-492):
- Line 476: `<div class='site-header__icons...'>`
- Line 478: `{{ search_bar }}` - rendered search bar fragment
- Line 479: `{{ header_cart_icon }}` - rendered cart icon fragment (lines 79-98)
- Line 481-484: Menu hamburger button (`icon-hamburger`)
- Line 487-489: Account login icon (if enabled) - rendered via `{% render 'icon-login' %}`

**Icon Components:**

1. **Search Icon** (`snippets/icon-search.liquid`):
   - SVG inline: `<svg class="icon icon-search" viewBox="0 0 37 40">...</svg>`
   - Used in search button (desktop and mobile versions, lines 190-196)
   - Toggles search form visibility

2. **Cart Icon** (lines 79-98 in header.liquid):
   - Rendered as `header_cart_icon` capture
   - Uses setting `cart_icon_style` from global theme settings
   - Icon rendered via `{% render 'icon', icon: cart_icon_style %}`
   - Shows cart count badge when items present
   - Links to cart page or opens cart drawer based on `settings.cart_type`

3. **Account Icon** (`snippets/icon-login.liquid`):
   - SVG inline: circular user icon
   - Rendered directly or wrapped in dropdown menu (lines 354-382, 516-546)
   - Shows customer name when logged in
   - Dropdown menu with My Orders, Address Book, Settings, Logout links

**Header Block System:**

From `header-group.json` and header.liquid schema (lines 1457+):
- Block type: "mega_menu"
  - Settings: menu_item (which main menu item to attach to), images (up to 2 featured images with text/links)
  - Logic: In header.liquid line 649-658, checks if link title matches block menu_item
  - When matched, sets `is_mega_menu = true` and renders mega-menu via `snippets/mega-menu.liquid`

- Block type: "category_menu"
  - Legacy option for category-based navigation
  - Rendered conditionally at lines 631-639

**Configuration in header-group.json:**
```json
{
  "header": {
    "blocks": {
      "c2448e7c...": {"type": "category_menu", "settings": {...}},
      "c29bc043...": {"type": "mega_menu", "settings": {...}}
    }
  }
}
```

## Key Abstractions

**Captured Fragments:**
- Purpose: Modular code organization within single section; define UI once, reuse in responsive layouts
- Pattern: `{% capture section_name %}...{% endcapture %}` (lines 79, 102, 161, 186)
- Examples: `header_cart_icon`, `logo_element`, `search_bar`, `top_navitagion_links`
- Benefit: Avoids repetition when rendering same element in different responsive breakpoints

**Conditional Rendering Layers:**
- Purpose: Handle multiple layout variations (logo position changes entire DOM structure)
- Pattern: `{% if section.settings.align_logo == 'left' %}...{% else %}...{% endif %}`
- Three modes: 'left' (grid with sidebar logo), 'center' (symmetric), 'inline' (horizontal)
- Each mode changes icon order, spacing, breakpoints

**Settings Schema System:**
- Purpose: Merchant-facing configuration UI generator
- Pattern: JSON array in section template defining input fields (image_picker, text, checkbox, select, range)
- Translation: All labels use `t:` prefix for i18n lookup (e.g., `t:sections.header.settings.logo.label`)
- Example (lines 1350-1368): Logo image picker, max-width range (50-250px)

**Icon Abstraction:**
- Purpose: Centralized icon management with style variant support
- Pattern: `{% render 'icon', icon: variable_name %}` (line 95, 191, etc.)
- Snippets: `snippets/icon.liquid` (main dispatcher), `snippets/icon-*.liquid` (individual SVGs)
- Benefit: Allows theme-wide icon swap without touching individual section code

## Entry Points

**Primary Entry Point:**
- Location: `layout/theme.liquid`
- Triggers: All page requests
- Responsibilities: Document head, CSS/JS loading, layout wrapper, GA tracking, font setup

**Section Entry Points:**
- Location: `sections/header.liquid`
- Triggers: Page render when present in template JSON
- Responsibilities: Header navigation, search, cart, account, logo display

- Location: `sections/footer.liquid`
- Triggers: Always rendered (in theme.liquid likely)
- Responsibilities: Footer links, contact, social, newsletter signup

- Location: `sections/product-template.liquid`
- Triggers: Product pages
- Responsibilities: Product display, variants, reviews, recommendations

**Template Entry Points:**
- Location: `templates/product.json`
- Triggers: Product page request
- Responsibilities: Define sections/blocks for product page layout

- Location: `templates/collection.json`
- Triggers: Collection page request
- Responsibilities: Product grid, filters, sorting

- Location: `templates/cart.json`
- Triggers: Cart page request
- Responsibilities: Cart items, checkout button

## Error Handling

**Strategy:** Graceful degradation with conditional content

**Patterns:**

1. **Missing Data Handling:**
   - Example (line 111-150): Check `section.settings.logo != blank` before rendering
   - Fallback: Render shop name as text link if logo not set

2. **Feature Flags:**
   - Example (line 66): `if section.settings.enable_live_search` controls search feature
   - Conditional rendering prevents JavaScript errors if feature disabled

3. **Customer Conditional:**
   - Example (line 353): `if shop.customer_accounts_enabled` checks if accounts feature is on
   - Only renders account icon/dropdown if enabled

4. **Empty Menu Handling:**
   - Example (line 644): `for link in navigation_menu.links` loops safely (empty loop if no links)
   - Line 662: `if link.links.size == 0` determines simple link vs. dropdown

5. **Cart Item Count Guard:**
   - Line 96: `if cart.item_count == 0` class `shide` hides badge when zero

## Cross-Cutting Concerns

**Logging:** Not present in theme (Shopify handles server logs)

**Validation:**
- Client-side: HTML5 form validation on search, checkout
- Server-side: Shopify validates product variants, payment data

**Authentication:**
- Check: `if customer` to determine login state (line 360, 523)
- Redirect: Links to `routes.account_login_url` for login flow
- Logout: Link to `routes.account_logout_url`

**Localization:**
- Translation filter: `{{ 'section.header.total' | t }}` (line 83)
- Language selector: Form in header top navigation (lines 759-779, 413-433)
- Currency selector: Disclosure dropdown (lines 736-756, 391-410)

**Accessibility:**
- ARIA attributes: `aria-expanded`, `aria-haspopup`, `aria-controls`, `role="navigation"`, `role="banner"`
- Labels: `aria-label` for icon buttons (line 481)
- Semantic HTML: `<header>`, `<nav>`, `<button>`, `<ul>`/`<li>` for lists

**Responsive Design:**
- Breakpoints: 750px (medium), 990px (large), 1400px (widescreen) - defined in theme.js
- Utility classes: `medium-up--`, `small--`, `tablet--` prefixes (line 507: `medium-up--two-fifths`)
- Mobile nav: Separate DOM branch (line 810: `mobile-nav-wrapper medium-up--hide`)

---

*Architecture analysis: 2026-03-29*
