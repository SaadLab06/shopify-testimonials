/**
 * i18n-core.js
 *
 * Lightweight internationalisation runtime for multi-site WordPress deployments.
 *
 * How it works:
 *   1. A per-site language file (e.g. lang-fr.js) sets window.I18N.strings
 *      before this script runs, or this script sets the default empty object.
 *   2. T(key)  — resolves a dot-notation key like "quiz.step1.question"
 *      against I18N.strings and returns the matching string.
 *      Falls back to the key itself if not found, and warns in the console.
 *   3. Tf(key, vars) — same as T() but performs {placeholder} substitution
 *      using the vars object, e.g. Tf('quiz.result', { n: 3, total: 7 }).
 *   4. On DOMContentLoaded the runtime auto-translates the DOM:
 *        data-i18n="some.key"             → element.textContent
 *        data-i18n-placeholder="some.key" → element.placeholder attribute
 *
 * Load order (in <head> or before body close):
 *   <script src="lang-fr.js"></script>   <!-- sets window.I18N.strings -->
 *   <script src="i18n-core.js"></script> <!-- registers T / Tf / auto-translate -->
 */
(function (window, document) {
  'use strict';

  /* ── namespace ─────────────────────────────────────────────────────────── */

  window.I18N = window.I18N || {};
  window.I18N.strings = window.I18N.strings || {};

  /* ── internal helpers ───────────────────────────────────────────────────── */

  /**
   * Resolve a dot-notation key against an object.
   * Returns undefined when any segment is missing.
   */
  function _resolve(obj, key) {
    var parts = key.split('.');
    var cursor = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cursor === null || cursor === undefined || typeof cursor !== 'object') {
        return undefined;
      }
      cursor = cursor[parts[i]];
    }
    return cursor;
  }

  /* ── public API ─────────────────────────────────────────────────────────── */

  /**
   * T(key) — translate a dot-notation key.
   * Returns the translated string, or the key itself when not found.
   */
  window.T = function T(key) {
    var value = _resolve(window.I18N.strings, key);
    if (value === undefined || value === null) {
      console.warn('[i18n] Missing key:', key);
      return key;
    }
    return String(value);
  };

  /**
   * Tf(key, vars) — translate then replace {placeholders}.
   * vars is a plain object whose keys match the placeholder names.
   * Example: Tf('quiz.result', { n: 3, total: 7 })
   *          with string "You got {n} out of {total}" → "You got 3 out of 7"
   */
  window.Tf = function Tf(key, vars) {
    var str = window.T(key);
    if (!vars || typeof vars !== 'object') {
      return str;
    }
    return str.replace(/\{([^}]+)\}/g, function (match, placeholder) {
      return Object.prototype.hasOwnProperty.call(vars, placeholder)
        ? String(vars[placeholder])
        : match;
    });
  };

  /* ── DOM auto-translation ────────────────────────────────────────────────── */

  function _translateDOM() {
    var textNodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      el.textContent = window.T(el.getAttribute('data-i18n'));
    }

    var placeholderNodes = document.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < placeholderNodes.length; j++) {
      var pel = placeholderNodes[j];
      pel.setAttribute(
        'placeholder',
        window.T(pel.getAttribute('data-i18n-placeholder'))
      );
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', _translateDOM);
  } else {
    _translateDOM();
  }

}(window, document));
