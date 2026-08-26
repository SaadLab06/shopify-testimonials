// @ts-check
//
// Cart & checkout validation — rental dates.
//
// This is the ONLY layer a customer cannot bypass. The theme's calendar and the
// eligibility page both run in the browser, so a hand-built cart permalink like
//   /cart/<rentalVariantId>:1?attributes[Dates]=32 décembre 2099
// skips them entirely. This function runs on Shopify's side at checkout.
//
// Rules are kept in sync with the theme:
//   - theme min lead time : J+2 before 14h Paris, J+3 after  (2 is the floor here)
//   - theme max horizon   : theme setting `rental_max_horizon_days` (default 180)
// If you change the theme setting, change MAX_HORIZON_DAYS below to match.

const MIN_LEAD_DAYS = 2;
const MAX_HORIZON_DAYS = 180;

const DAY = 86400000;

/** Parse a strict YYYY-MM-DD string into a UTC timestamp, or null if malformed. */
function parseYmd(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const ts = Date.parse(value + 'T00:00:00Z');
  return Number.isNaN(ts) ? null : ts;
}

/**
 * @param {any} input
 * @returns {{operations: Array<any>}}
 */
export function cartValidationsGenerateRun(input) {
  const lines = (input && input.cart && input.cart.lines) || [];

  // Only police carts that actually contain a rental. Set the product metafield
  // custom.requires_rental_dates = true on the rental product (see README).
  const needsDates = lines.some(function (line) {
    const product = line && line.merchandise && line.merchandise.product;
    return !!(product && product.requiresRentalDates && product.requiresRentalDates.value === 'true');
  });
  if (!needsDates) return { operations: [] };

  const errors = [];
  const reject = function (message) { errors.push({ message: message, target: 'cart' }); };

  const cart = (input && input.cart) || {};
  const start = parseYmd(cart.debut && cart.debut.value);
  const end = parseYmd(cart.fin && cart.fin.value);
  const days = parseInt((cart.jours && cart.jours.value) || '', 10);
  const today = parseYmd(input && input.shop && input.shop.localTime && input.shop.localTime.date);

  if (start === null || end === null) {
    reject("Les dates de location sont manquantes ou invalides. Merci de réserver depuis la page de location.");
  } else if (end <= start) {
    reject("La date de fin de location doit être postérieure à la date de début.");
  } else {
    const span = Math.round((end - start) / DAY);
    if (Number.isFinite(days) && days > 0 && span !== days) {
      reject("La durée de location ne correspond pas aux dates sélectionnées.");
    }
    if (today !== null) {
      if (start < today + MIN_LEAD_DAYS * DAY) {
        reject("La date de début est trop proche. Réservez au moins " + MIN_LEAD_DAYS + " jours à l'avance.");
      }
      if (end > today + MAX_HORIZON_DAYS * DAY) {
        reject("Les réservations sont possibles jusqu'à " + MAX_HORIZON_DAYS + " jours à l'avance.");
      }
    }
  }

  return { operations: errors.length ? [{ validationAdd: { errors: errors } }] : [] };
}
