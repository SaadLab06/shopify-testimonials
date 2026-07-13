# Testing Patterns

**Analysis Date:** 2026-03-29

## Test Framework

**Status:** Not Detected

No testing framework is configured in this Shopify theme codebase. The following are not present:
- Jest configuration files
- Vitest configuration files
- Test files with `.test.js`, `.test.ts`, `.spec.js`, `.spec.ts` naming
- Testing libraries (Jest, Vitest, Mocha, Jasmine, Cypress, Playwright)
- Test-related npm scripts in package.json

**Assertion Library:** Not Applicable

**Run Commands:** Not Applicable - No test runner configured

## Test File Organization

**Current State:** No test files exist in codebase

**Recommended Structure for Future Testing:**

```
/tests
├── unit/
│   ├── core.test.js
│   ├── collection-page.test.js
│   ├── dynamic-icon.test.js
│   └── theme.test.js
├── integration/
│   ├── header.integration.js
│   └── cart.integration.js
└── fixtures/
    ├── mock-data.js
    └── dom-fixtures.html
```

**Recommended Naming:**
- Test files: `[module].test.js` or `[module].spec.js`
- Located in `/tests` directory separate from source
- Mirror source directory structure under `/tests/unit` or `/tests/integration`

## Test Structure

**Recommended Pattern for Shopify Themes:**

Based on the codebase structure, tests should follow this pattern:

```javascript
describe('Core Custom Element', () => {
  describe('initialization', () => {
    it('should set up IntersectionObserver if onIntersect method exists', () => {
      const element = document.createElement('custom-element');
      element.setAttribute('section-id', 'test-section-1');
      assert.ok(element.observer instanceof IntersectionObserver);
    });
  });

  describe('event subscription', () => {
    it('should handle event subscription with proper binding', () => {
      // test implementation
    });
  });
});
```

**Patterns Observed in Codebase:**

1. **Custom Element Lifecycle** (in `e:/Saad/shopify/full store files/assets/core.js`):
   - connectedCallback() - element inserted to DOM
   - disconnectedCallback() - element removed from DOM
   - render() - optional rendering method

2. **Event Handling:**
   - subscribe(eventName, options) - event subscription
   - publishEvent(eventName, data, sectionId) - custom event publishing
   - Event listener management with binding

3. **DOM Manipulation:**
   - Lazy element selection: this.$element = this.querySelector(selector)
   - Array element mapping: this.$items = Array.from(this.querySelectorAll(selector))
   - Content replacement: this.replaceChildren(...nodes)

## Mocking

**No Testing Framework Detected** - Mocking patterns not currently applicable

**If Testing Were Implemented:**

Recommended mocking approach for this codebase:

```javascript
beforeEach(() => {
  global.IntersectionObserver = jest.fn(() => ({
    observe: jest.fn(),
    unobserve: jest.fn(),
  }));

  global.localStorage = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  };

  global.fetch = jest.fn();
});
```

**What to Mock:**
- IntersectionObserver - browser API for visibility detection
- fetch() - HTTP requests (used in dynamic-icon.js for loading SVGs)
- localStorage - used in dynamic-icon.js for icon caching
- window.matchMedia() - media query matching (used in collection-page.js)
- customElements.define() - if testing element registration

**What NOT to Mock:**
- DOM query methods: querySelector(), querySelectorAll()
- DOM event dispatching: dispatchEvent(), addEventListener()
- Element lifecycle: connectedCallback(), disconnectedCallback()
- CSS classes: classList.add(), classList.remove()

## Fixtures and Factories

**Current State:** No test fixtures or factories exist

**Recommended Pattern:**

Create utilities in /tests/fixtures/ directory:

```javascript
// tests/fixtures/mock-data.js
export const mockCartData = {
  item_count: 2,
  total_price: 15900,
  items: [
    { title: 'Product 1', price: 7900 },
    { title: 'Product 2', price: 8000 }
  ]
};

export function createCustomElement(tagName, sectionId) {
  const element = document.createElement(tagName);
  element.setAttribute('section-id', sectionId);
  return element;
}

export function createHeaderButtons() {
  const searchBtn = document.createElement('button');
  searchBtn.className = 'header-search-button header-search-button--desktop';

  const cartBtn = document.createElement('div');
  cartBtn.className = 'header_cart_info';

  const accountBtn = document.createElement('button');
  accountBtn.className = 'customer_nav_button';

  return { searchBtn, cartBtn, accountBtn };
}
```

**Test Data Location:**
- Create `/tests/fixtures/` directory
- Store mock data and factories there
- Import fixtures into test files

## Coverage

**Requirements:** No coverage configuration detected

**Recommendation:** If testing is implemented, set coverage targets:
- Functions: 70%+
- Branches: 60%+
- Lines: 70%+

Focus coverage on:
- Custom element lifecycle hooks
- Event handling and subscriptions
- DOM manipulation and re-rendering
- Error handling paths

## Test Types

**Unit Tests:**

Scope: Individual functions and custom elements in isolation

Examples to test from codebase:
- `e:/Saad/shopify/full store files/assets/core.js` - Core custom element lifecycle
- `e:/Saad/shopify/full store files/assets/dynamic-icon.js` - Icon loading and caching
- `e:/Saad/shopify/full store files/assets/collection-page.js` - Filter/sort handlers
- Theme utility functions

**Integration Tests:**

Scope: Multiple components working together

Examples:
- Header with search button, cart, and account icons working together
- Search with category filters integration
- Cart updates reflecting in icon count display
- Filter/sort integration on collection page

**E2E Tests:**

Framework: Not configured (could add Cypress or Playwright)

Current state: No E2E tests exist. Shopify development typically relies on manual browser testing.

Recommendation if E2E is added:
- Critical flows: Add to cart → View cart → Checkout
- Search: Type query → See results → Click product
- Navigation: Menu interactions, mobile responsive behavior
- Header: Sticky header, logo switching, search dropdown

## Common Patterns

**Async Testing:**

Expected pattern if async tests were implemented:

```javascript
describe('Dynamic Icon Loader', () => {
  it('should fetch and cache icon', async () => {
    const element = document.createElement('load-icon');
    element.setAttribute('name', 'search');
    await element.render();
    assert.ok(element.querySelector('svg'));
  });

  it('should handle fetch failure', async () => {
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('Network error'))
    );
    const element = document.createElement('load-icon');
    await element.render();
    assert.strictEqual(element.parentNode, null);
  });
});
```

Async patterns in codebase (from `e:/Saad/shopify/full store files/assets/dynamic-icon.js`):
- async/await for fetch operations
- IntersectionObserver callbacks
- Promise-based module imports: const { Core } = await importModule('Core')

**Error Testing:**

Expected pattern:

```javascript
describe('Error Handling', () => {
  it('should handle fetch failures gracefully', async () => {
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('404'))
    );
    const element = document.createElement('load-icon');
    await element.render();
    assert.strictEqual(element.parentNode, null);
  });

  it('should log errors to console', async () => {
    const spy = jest.spyOn(console, 'error');
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('Network'))
    );
    await element.render();
    assert(spy.called);
    spy.mockRestore();
  });
});
```

Error handling in codebase:
- Try-catch: `try { ... } catch (error) { console.error() }`
- Status checks: `if (!res.ok) throw new Error(res.status)`
- Graceful degradation: Element removal on failure

## Recommended Testing Strategy

For this Shopify theme with Liquid templates and JavaScript:

1. **Focus Areas:**
   - Custom element behavior (Core class)
   - Event subscription and publishing
   - DOM manipulation and re-rendering
   - Error recovery

2. **Testing Approach:**
   - Unit tests for JavaScript utilities and custom elements
   - Integration tests for header/search/cart interactions
   - Manual browser testing for Liquid template rendering

3. **Quick Start:**
   - Install Jest: npm install --save-dev jest
   - Add test script: "test": "jest"
   - Create /tests/unit/ and /tests/fixtures/ directories
   - Write tests for highest-risk code paths first

4. **Critical Files to Test:**
   - `e:/Saad/shopify/full store files/assets/core.js`
   - `e:/Saad/shopify/full store files/assets/dynamic-icon.js`
   - `e:/Saad/shopify/full store files/assets/collection-page.js`
   - `e:/Saad/shopify/full store files/sections/header.liquid`

---

*Testing analysis: 2026-03-29*
