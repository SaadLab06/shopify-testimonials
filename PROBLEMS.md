# Header Component — Known Issues

## Problem 1: Search Icon Shows Even When Live Search is OFF

**Symptom:** In the Shopify header customizer, there's an "Enable live search" toggle. When turned OFF, the search icon (with its dropdown search form) still appears on the site.

**Root Cause:** The `enable_live_search` setting is only saved as a `data-` attribute on the header HTML element (`data-enable_live_search="false"`). It's never used to conditionally render or hide the search button/form. The search button and dropdown are always output in the HTML regardless of the setting.

**Expected Behavior:** When live search is OFF, the search dropdown should not render. A simple `<a href="/search">` link should appear instead, navigating to the default search page.

---

## Problem 2: Account Icon Not Visible Before Scrolling on Homepage

**Symptom:** On the homepage, the header overlaps the slideshow (transparent background). Before scrolling, the account icon is invisible/hard to see. After scrolling (sticky header with white background), it looks fine.

**Root Cause:** The account icon `<a>` tag has an inline style with `color:#1a1a1a` (dark color). The CSS tries to override all header elements to white (`color:#fff`) when over the slideshow using `!important` rules. But inline styles have higher specificity than external stylesheet rules — even ones with `!important` can behave inconsistently across browsers when competing with inline styles, especially for SVG stroke/color inheritance. The result: the icon stays dark against the dark slideshow background = invisible.

**Expected Behavior:** The account icon should be white/visible when the header is transparent over the slideshow, and dark when the header has a solid background after scrolling.
