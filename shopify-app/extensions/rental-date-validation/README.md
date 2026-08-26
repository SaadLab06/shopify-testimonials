# Rental date validation (Shopify checkout validation function)

Server-side guard that rejects a checkout whose rental dates are impossible.

## Why this exists

The theme validates dates in three places (configurator calendar, `saveAndNavigate`,
and the eligibility page). All three run **in the customer's browser**, so all three
can be skipped by building a cart permalink by hand:

```
https://exoboost.fr/cart/<rentalVariantId>:1?attributes[Dates]=32 décembre 2099
```

The rental variant IDs are public — they are server-rendered into the location page
as `window.LOC_DYNAMIC`. This function is the only layer a customer cannot bypass,
because it runs on Shopify's side during checkout.

## What it checks

Only for carts containing a product flagged as a rental (see setup step 1):

| Rule | Rejected when |
|---|---|
| Dates present and well-formed | `Debut`/`Fin` missing or not `YYYY-MM-DD` |
| Chronological | `Fin` <= `Debut` |
| Duration matches | span in days != `Jours` attribute |
| Minimum lead time | `Debut` < today + 2 days |
| Maximum horizon | `Fin` > today + 180 days |

The theme writes `Debut`, `Fin` and `Jours` as cart attributes in
`sections/eligibility-check.liquid`. A hand-built permalink has none of them,
so it fails the first rule.

## Keep in sync

`MAX_HORIZON_DAYS` in `src/run.js` must match the theme setting
**Theme settings → Location — Dates → Réservation possible jusqu'à**
(`settings.rental_max_horizon_days`, default 180). Changing one without the other
lets the browser and the server disagree.

`MIN_LEAD_DAYS` is 2 here on purpose: the theme uses J+2 before 14h Paris and J+3
after, so 2 is the permissive floor that never rejects a legitimate booking.

## Setup

**1. Flag the rental product** (Shopify admin, no code)

Settings → Custom data → Products → Add definition:

- Namespace and key: `custom.requires_rental_dates`
- Type: `True or false`

Then open the rental product and set it to **true**. Do this for every product that
must carry rental dates. Products without the flag are ignored entirely by this
function, so the rest of the store is unaffected.

**2. Scaffold the extension**

Let the Shopify CLI generate the app and extension so `shopify.extension.toml` and
the build config match your CLI version — then copy the two source files over:

```bash
npm install -g @shopify/cli@latest
```

```bash
shopify app init
```

```bash
shopify app generate extension --template cart_checkout_validation --name rental-date-validation
```

Copy `src/run.js` and `src/run.graphql` from this folder into the generated
extension, replacing the samples. Keep the generated export name if the CLI used a
different one — the export in `run.js` must match the `export` value in
`shopify.extension.toml`.

**3. Deploy and enable**

```bash
shopify app deploy
```

Install the app on the store, then in Shopify admin go to
**Settings → Checkout → Checkout rules**, add the validation, and choose whether
checkout should be blocked when the function fails to run.

## Test before enabling

This logic is unit-tested (13 cases: the permalink attack, malformed dates, horizon
boundaries, mixed carts) but has **not** been run against a real Shopify checkout.
Before enabling it on the live store:

1. Deploy to a development store first.
2. Place one normal (non-rental) order — it must be unaffected.
3. Place one legitimate rental booking through the configurator — it must succeed.
4. Try the hand-built permalink above — it must be blocked at checkout.

Only then enable it on production. Pay particular attention to step 3: if any other
path can add the rental product to a cart (a plain product page with an add-to-cart
button, for example), that path will now be blocked, because it does not set the
date attributes.

## Related: n8n booking veto

`sections/eligibility-check.liquid` now reads the webhook response before sending the
customer to checkout. To have n8n refuse a booking (for example when the slot was
taken between the calendar render and the submit), return this JSON body:

```json
{ "approved": false, "reason": "Ces dates viennent d'être réservées." }
```

`reason` is shown to the customer; it is optional and falls back to a generic
message. Anything else in the response — including the current response — is
treated as approval, so the flow keeps working until you implement the check.
That fail-open default is deliberate: it means adding this file cannot break
checkout, but it also means the veto does nothing until n8n starts sending it.
