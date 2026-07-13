# Coding Conventions

**Analysis Date:** 2026-03-29

## Naming Patterns

**Files:**
- Liquid templates: kebab-case with `.liquid` extension (e.g., `header.liquid`, `icon-search.liquid`)
- CSS files: kebab-case with `.css` extension (e.g., `core.css`, `custom.css`)
- JavaScript files: kebab-case or camelCase with `.js` extension (e.g., `collection-page.js`, `dynamic-icon.js`)
- Snippet files: kebab-case prefix `icon-` for icon snippets (e.g., `icon-search.liquid`, `icon-facebook.liquid`)

**CSS Classes:**
- Kebab-case for all class names
- BEM-inspired structure with double underscores for element variants: `.header_top__wrapper`
- Modifier states use double hyphens: `.header-search-button--mobile`, `.header-search-button--desktop`
- Prefix pattern for related components: `.site-header__*`, `.header_*`, `.cart_*`, `.search_*`
- Alternative separator convention: underscores used interchangeably with hyphens (e.g., `.site-header__icons` and `.header_cart_info` in same codebase)
- Utility classes: `.text-right`, `.hide`, `.show_cart_subtotal`

**JavaScript Variables and Functions:**
- camelCase for variable and function names: `handleizeStr`, `checkFirstIndexSection`, `isSlideshowFirstSection`
- Constructor functions use PascalCase: `Collection`, `Sections`, `Core`
- DOM element references prefixed with `$`: `this.$element`, `this.$searchButton`
- Event handlers prefixed with underscore: `_onSectionLoad`, `_onFilterChange`, `_onSortChange`, `_getDefaultSortValue`, `_initBreakpoints`
- Private methods/properties use underscore prefix: `_loadIcon`, `_displayIcon`, `_setIconProps`, `_removeContainer`
- Custom element classes extend native HTMLElement and use class syntax

## Code Style

**Formatting:**
- No explicit linter/formatter config detected; style is mixed
- CSS uses minified format with `!important` flags extensively for specificity overrides
- Liquid templates use standard Shopify template syntax with proper indentation
- JavaScript uses modern ES6+ syntax with arrow functions, async/await, const/let

**CSS Conventions:**
- `!important` flags used extensively to override default theme styles (e.g., `display: flex !important`, `padding: 0 !important`)
- Flexbox used for layout: `.site-header` uses `display: flex`, `flex-wrap`, `align-items`, `justify-content`
- CSS order properties for flex layout: `.logo_element-wrapper {order: 1}`, `.site-header__icons {order: 3}`
- Gap property used for spacing in flex containers: `gap: 28px`, `gap: 8px`
- Responsive design using `@media screen and (max-width: 749px)` for mobile
- Color variables: `var(--color-text)`, `var(--color-btn-primary)`, `var(--color-body)`
- SVG styling: stroke and color properties controlled with CSS

## Import Organization

**Liquid Rendering:**
- Render snippets with kebab-case names: `{% render 'icon', icon: cart_icon_style %}`
- Conditional rendering with Liquid control flow: `{% if condition %}`, `{% unless condition %}`
- Capture blocks for content composition: `{% capture variable_name %} ... {% endcapture %}`
- Assign blocks for variable assignment: `{%- assign variable = value -%}`

**JavaScript Modules:**
- Module imports use async/await pattern: `const { Core } = await importModule('Core')`
- Custom elements defined with `customElements.define('element-name', class extends Core {})`
- Theme namespace pattern: `window.theme = window.theme || {}`, `theme.Collection`, `theme.Sections`
- Self-executing async IIFE pattern: `(async () => { ... })()`

## Header Icon Layout and Styling

**CSS for Header Icons (Account, Cart, Search) - Special Focus**

The header implements a flex-based layout system for icon positioning defined in `e:/Saad/shopify/full store files/assets/custom.css`:

**Flex Order System:**
Lines 7-12 define the flex ordering hierarchy:
- `.logo_element-wrapper` has order 1 (leftmost)
- `#AccessibleNav` (main menu) has order 2 with flex: 1 1 auto (takes available space)
- `.site-header__icons:not(.text-right)` has order 3
- `.site-header__icons.text-right` has order 4 (rightmost)

**Icon Container Styling:**
Lines 13 define the icon wrapper:
- `.site-header__icons-wrapper` uses display flex with 8px gap
- All icons aligned vertically with align-items center

**Individual Icon Buttons:**
- Search button (line 18): `.header-search-button` displays as flex, 22px SVG, responsive visibility
- Cart icon (lines 24-25): `.header_cart_info .cart_icon` has 6px padding, 22px SVG, includes count badge
- Account button (line 26): `.customer_nav_button` hides span text, 22px SVG

**Responsive Behavior:**
Line 60 defines mobile breakpoint at 749px:
- Header flex-wraps on mobile
- Mobile search button visible, desktop hidden
- Navigation hidden on mobile, shown on desktop

Files involved:
- `e:/Saad/shopify/full store files/sections/header.liquid` - header markup and settings
- `e:/Saad/shopify/full store files/assets/custom.css` - flex ordering and icon styling
- `e:/Saad/shopify/full store files/snippets/icon-*.liquid` - individual icon SVGs

## Error Handling

**JavaScript:**
- Try-catch blocks for async operations: `try { ... } catch (error) { console.error(error) }`
- Error logging to console: `console.error(error.message)`
- Null/fallback checks: `if (!res.ok) throw new Error(res.status)`
- Type checking: `typeof this.onIntersect == 'function'`, `if(options?.global || this.sectionId)`
- Intersection Observer pattern for in-view detection with error handling

**Liquid:**
- Conditional rendering for missing data: `{% if section.settings.logo != blank %}`
- Default values: `{%- assign navigation_menu = linklists[navigation_menu_handle] -%}`
- Noscript fallback for images and dynamic content

## Logging

**Framework:** Console object (browser native)

**Patterns:**
- Error logging: `console.error(error.message)`
- No debug logs observed in production code
- Error tracking appears minimal; exceptions handled but not logged systematically

## Comments

**When to Comment:**
- Liquid templates include section comments: `{%- comment -%} SOCIAL MEDIA {%- endcomment -%}`
- Case statements in Liquid use comments to mark logical groupings
- Comments mark major sections in CSS: `/* SLATE */`, `/* Homepage Slideshow */`, `/* Header */`

**JSDoc/TSDoc:**
- No JSDoc comments observed in provided code
- Custom element classes lack inline documentation
- Core class and method documentation minimal

## Function Design

**Size:** Functions average 20-100 lines in JavaScript; shorter utility functions exist

**Parameters:**
- Constructor pattern: `function Collection(container) { ... }`
- Single parameter or options object pattern: `_onFilterChange(event)`, `subscribe(eventName, options)`
- Optional chaining for options: `options?.global`, `options?.once`

**Return Values:**
- Functions return values or side effects: `return svg;`, `return localStorage.getItem(...)`
- Setter/getter pattern for computed properties: `get iconName()`, `set localIcon(svg)`
- Promise returns for async operations: `async _loadIcon()`

## Module Design

**Exports:**
- No ES6 module exports observed; Shopify uses section/snippet rendering pattern
- Window namespace for theme utilities: `window.theme.Collection = function() { ... }`
- Custom elements auto-register: `customElements.define('load-icon', class extends Core { ... })`

**Barrel Files:**
- No barrel files detected
- Snippets are self-contained and rendered via Liquid

**Custom Elements:**
- Web Components extend `Core` base class (defined in `e:/Saad/shopify/full store files/assets/core.js`)
- Component lifecycle: `connectedCallback()`, `disconnectedCallback()`
- Event subscription system: `subscribe(eventName, handler)`
- Element property mapping: `this.$element = this.querySelector(selector)`

---

*Convention analysis: 2026-03-29*
