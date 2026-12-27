// ─────────────────────────────────────────────────────────────────────────────
// Atelier Quest Validation — Rule-Based Validator
// ─────────────────────────────────────────────────────────────────────────────
// Evaluates raw source code (HTML, CSS, JS, JSX/TSX) against deterministic
// rules from the validation rule registry.
//
// 186 rules across six categories:
//   - HTML Tag evaluators (simple tag presence checks)
//   - HTML Pattern evaluators (regex-based attribute/structure checks)
//   - CSS Pattern evaluators (properties, selectors, functions)
//   - JavaScript Pattern evaluators (syntax, API, and pattern checks)
//   - React Pattern evaluators (hooks, components, testing)
//   - Count-based evaluators (minimum occurrence thresholds)
//
// Three factory helpers produce evaluator functions:
//   createTagEvaluator     – checks for an opening HTML tag
//   createPatternEvaluator – checks for a regex pattern match
//   createCountEvaluator   – checks for a minimum number of matches
//
// Input:  Raw source string via context.sourceContent
// Output: ObjectiveValidationResult with per-rule verdicts and evidence
// ─────────────────────────────────────────────────────────────────────────────

import type {
  ObjectiveValidationResult,
  ObjectiveValidationConfig,
  RuleBasedValidationConfig,
  ValidationContext,
  ValidatedObjective,
  RuleEvidence,
} from '../../types/validation';

import type { ValidatorStrategy } from '../validationService';
import { getRuleById } from '../../config/validationRules';

// ── Rule Evaluator Type ──────────────────────────────────────────────────────

/**
 * A function that evaluates a single rule against raw source code.
 * Returns a RuleEvidence artifact with pass/fail and supporting details.
 */
type RuleEvaluator = (html: string) => RuleEvidence;

// ── Rule Evaluator Factory Helpers ───────────────────────────────────────────

/**
 * Case-insensitive check for a specific HTML tag.
 * Returns evidence with the matched snippet or a clear failure message.
 */
function createTagEvaluator(ruleId: string, tagName: string): RuleEvaluator {
  // Match opening tags: <form, <form>, <form class="...">, etc.
  // Handles self-closing, attributes, and whitespace
  const pattern = new RegExp(`<${tagName}(\\s|>|/>)`, 'i');

  return (html: string): RuleEvidence => {
    const match = pattern.exec(html);
    const now = new Date().toISOString();

    if (match) {
      // Find line number of the match
      const beforeMatch = html.substring(0, match.index);
      const lineNumber = (beforeMatch.match(/\n/g) || []).length + 1;

      // Extract the full line for the snippet
      const lines = html.split('\n');
      const snippetLine = lines[lineNumber - 1]?.trim() || match[0];

      return {
        kind: 'rule',
        collectedAt: now,
        ruleId,
        passed: true,
        lineNumber,
        snippet: snippetLine,
      };
    }

    return {
      kind: 'rule',
      collectedAt: now,
      ruleId,
      passed: false,
      snippet: `No <${tagName}> element found`,
    };
  };
}

/**
 * Generic regex pattern evaluator.
 * Tests the source against `pattern` and returns evidence with the matched
 * line or a custom failure message.
 */
function createPatternEvaluator(
  ruleId: string,
  pattern: RegExp,
  failMsg: string,
): RuleEvaluator {
  return (html: string): RuleEvidence => {
    const match = pattern.exec(html);
    const now = new Date().toISOString();

    if (match) {
      const beforeMatch = html.substring(0, match.index);
      const lineNumber = (beforeMatch.match(/\n/g) || []).length + 1;

      const lines = html.split('\n');
      const snippetLine = lines[lineNumber - 1]?.trim() || match[0];

      return {
        kind: 'rule',
        collectedAt: now,
        ruleId,
        passed: true,
        lineNumber,
        snippet: snippetLine,
      };
    }

    return {
      kind: 'rule',
      collectedAt: now,
      ruleId,
      passed: false,
      snippet: failMsg,
    };
  };
}

/**
 * Count-based evaluator.
 * Counts occurrences of `pattern` (must have the global flag) and passes
 * only when the count meets or exceeds `minCount`.
 */
function createCountEvaluator(
  ruleId: string,
  pattern: RegExp,
  minCount: number,
  failMsg: string,
): RuleEvaluator {
  return (html: string): RuleEvidence => {
    const matches = html.match(pattern);
    const count = matches ? matches.length : 0;
    const now = new Date().toISOString();

    if (count >= minCount) {
      return {
        kind: 'rule',
        collectedAt: now,
        ruleId,
        passed: true,
        snippet: `Found ${count} occurrence(s) (need ${minCount})`,
      };
    }

    return {
      kind: 'rule',
      collectedAt: now,
      ruleId,
      passed: false,
      snippet: `${failMsg} (found ${count}, need ${minCount})`,
    };
  };
}

function createNavContainsLinksEvaluator(ruleId: string, minCount: number): RuleEvaluator {
  return (html: string): RuleEvidence => {
    const now = new Date().toISOString();
    const navMatch = /<nav[\s\S]*?>([\s\S]*?)<\/nav>/i.exec(html);
    if (!navMatch) {
      return {
        kind: 'rule',
        collectedAt: now,
        ruleId,
        passed: false,
        snippet: 'No <nav> element found',
      };
    }
    const navContent = navMatch[1];
    const linkMatches = navContent.match(/<a\s/gi);
    const count = linkMatches ? linkMatches.length : 0;
    if (count >= minCount) {
      return {
        kind: 'rule',
        collectedAt: now,
        ruleId,
        passed: true,
        snippet: `<nav> contains ${count} links (need ${minCount})`,
      };
    }
    return {
      kind: 'rule',
      collectedAt: now,
      ruleId,
      passed: false,
      snippet: `<nav> contains only ${count} links (need ${minCount})`,
    };
  };
}

function createUniqueWordsEvaluator(ruleId: string, minCount: number): RuleEvaluator {
  return (html: string): RuleEvidence => {
    const now = new Date().toISOString();
    
    // Remove scripts, styles, and HTML tags to get plain text
    let plainText = html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ');
      
    // Match alphabetical words of length >= 3
    const words = plainText.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
    const uniqueWords = new Set(words);
    const count = uniqueWords.size;
    
    if (count >= minCount) {
      return {
        kind: 'rule',
        collectedAt: now,
        ruleId,
        passed: true,
        snippet: `Found ${count} unique word(s) (need ${minCount})`,
      };
    }
    
    return {
      kind: 'rule',
      collectedAt: now,
      ruleId,
      passed: false,
      snippet: `Low content quality: only ${count} unique words found (need ${minCount}). Please write meaningful descriptions instead of repeating words.`,
    };
  };
}

// ── Evaluator Registry ───────────────────────────────────────────────────────
// Maps rule IDs → evaluator functions.  Organised by category.
// Only rules with registered evaluators can be executed.

const evaluators: Record<string, RuleEvaluator> = {

  // ── HTML Tag Evaluators ──────────────────────────────────────────────────
  'html-valid-doctype': createPatternEvaluator(
    'html-valid-doctype', /^\s*<!doctype\s+html\s*>/i, 'Start the document with <!DOCTYPE html>.'
  ),
  'html-has-html-head-body': createPatternEvaluator(
    'html-has-html-head-body',
    /<html(?:\s[^>]*)?>[\s\S]*?<head(?:\s[^>]*)?>[\s\S]*?<body(?:\s[^>]*)?>[\s\S]*?<\/html\s*>/i,
    'Wrap the <head> and <body> elements inside <html> and </html>.'
  ),
  'contains-article-tag':     createTagEvaluator('contains-article-tag', 'article'),
  'contains-aside-tag':       createTagEvaluator('contains-aside-tag', 'aside'),
  'contains-audio-tag':       createTagEvaluator('contains-audio-tag', 'audio'),
  'contains-body-tag':        createTagEvaluator('contains-body-tag', 'body'),
  'contains-button-tag':      createTagEvaluator('contains-button-tag', 'button'),
  'contains-details-tag':     createTagEvaluator('contains-details-tag', 'details'),
  'contains-dialog-tag':      createTagEvaluator('contains-dialog-tag', 'dialog'),
  'contains-fieldset':        createTagEvaluator('contains-fieldset', 'fieldset'),
  'contains-figcaption-tag':  createTagEvaluator('contains-figcaption-tag', 'figcaption'),
  'contains-figure-tag':      createTagEvaluator('contains-figure-tag', 'figure'),
  'contains-footer-tag':      createTagEvaluator('contains-footer-tag', 'footer'),
  'contains-form-tag':        createTagEvaluator('contains-form-tag', 'form'),
  'contains-head-tag':        createTagEvaluator('contains-head-tag', 'head'),
  'contains-header-tag':      createTagEvaluator('contains-header-tag', 'header'),
  'contains-html-tag':        createTagEvaluator('contains-html-tag', 'html'),
  'contains-label-tag':       createTagEvaluator('contains-label-tag', 'label'),
  'contains-legend':          createTagEvaluator('contains-legend', 'legend'),
  'contains-main-tag':        createTagEvaluator('contains-main-tag', 'main'),
  'contains-nav-tag':         createTagEvaluator('contains-nav-tag', 'nav'),
  'contains-p-tag':           createTagEvaluator('contains-p-tag', 'p'),
  'contains-picture-tag':     createTagEvaluator('contains-picture-tag', 'picture'),
  'contains-section-tag':     createTagEvaluator('contains-section-tag', 'section'),
  'contains-summary-tag':     createTagEvaluator('contains-summary-tag', 'summary'),
  'html-details-count-2':     createCountEvaluator('html-details-count-2', /<details(\s|>|\/>)/gi, 2, 'Fewer than 2 <details> tags found'),
  'html-summary-count-2':     createCountEvaluator('html-summary-count-2', /<summary(\s|>|\/>)/gi, 2, 'Fewer than 2 <summary> tags found'),
  'html-text-length-100':     createPatternEvaluator('html-text-length-100', /[\s\S]{100,}/, 'Source code is less than 100 characters long'),
  'html-details-contains-summary': createPatternEvaluator('html-details-contains-summary', /<details[\s\S]*?<summary[\s\S]*?<\/details>/i, 'No <details> element containing <summary> found'),
  'html-nav-contains-links':         createNavContainsLinksEvaluator('html-nav-contains-links', 5),
  'html-fieldset-contains-legend':   createPatternEvaluator('html-fieldset-contains-legend', /<fieldset[\s\S]*?<legend[\s\S]*?<\/fieldset>/i, 'No <legend> element nested inside <fieldset> found'),
  'html-video-contains-track':       createPatternEvaluator('html-video-contains-track', /<video[\s\S]*?<track[\s\S]*?<\/video>/i, 'No <track> element nested inside <video> found'),
  'html-picture-contains-source':     createPatternEvaluator('html-picture-contains-source', /<picture[\s\S]*?<source[\s\S]*?<\/picture>/i, 'No <source> element nested inside <picture> found'),
  'html-head-and-body-order':        createPatternEvaluator('html-head-and-body-order', /<head[\s\S]*?<\/head>[\s\S]*?<body[\s\S]*?<\/body>/i, '<head> must appear before <body> inside <html>'),
  'html-minimum-unique-words':       createUniqueWordsEvaluator('html-minimum-unique-words', 15),
  'contains-tbody-tag':       createTagEvaluator('contains-tbody-tag', 'tbody'),
  'contains-tfoot-tag':       createTagEvaluator('contains-tfoot-tag', 'tfoot'),
  'contains-thead-tag':       createTagEvaluator('contains-thead-tag', 'thead'),
  'contains-time-tag':        createTagEvaluator('contains-time-tag', 'time'),
  'contains-title-tag':       createTagEvaluator('contains-title-tag', 'title'),
  'contains-track-tag':       createTagEvaluator('contains-track-tag', 'track'),
  'contains-video-tag':       createTagEvaluator('contains-video-tag', 'video'),

  // ── HTML Pattern Evaluators ──────────────────────────────────────────────
  'contains-doctype':               createPatternEvaluator('contains-doctype', /<!DOCTYPE\s+html>/i, 'No <!DOCTYPE html> found'),
  'contains-heading-tag':           createPatternEvaluator('contains-heading-tag', /<h[1-6](\s|>)/i, 'No heading element found'),
  'contains-meta-tag':              createPatternEvaluator('contains-meta-tag', /<meta\s/i, 'No <meta> tag found'),
  'contains-img-with-alt':          createPatternEvaluator('contains-img-with-alt', /<img\s[^>]*alt\s*=/i, 'No <img> with alt attribute found'),
  'contains-hash-href-anchor':      createPatternEvaluator('contains-hash-href-anchor', /href\s*=\s*["']#/i, 'No anchor with hash href found'),
  'contains-noopener-noreferrer':   createPatternEvaluator('contains-noopener-noreferrer', /rel\s*=\s*["'][^"']*noopener/i, 'No rel="noopener noreferrer" found'),
  'contains-th-scope-col':          createPatternEvaluator('contains-th-scope-col', /scope\s*=\s*["']col["']/i, 'No <th scope="col"> found'),
  'contains-th-scope-row':          createPatternEvaluator('contains-th-scope-row', /scope\s*=\s*["']row["']/i, 'No <th scope="row"> found'),
  'contains-colspan-attr':          createPatternEvaluator('contains-colspan-attr', /colspan\s*=\s*["']\d/i, 'No colspan attribute found'),
  'contains-rowspan-attr':          createPatternEvaluator('contains-rowspan-attr', /rowspan\s*=\s*["']\d/i, 'No rowspan attribute found'),
  'contains-datetime-attr':         createPatternEvaluator('contains-datetime-attr', /datetime\s*=\s*["']/i, 'No datetime attribute found'),
  'contains-controls-attr':         createPatternEvaluator('contains-controls-attr', /controls(\s|>|\/)/i, 'No controls attribute found'),
  'contains-poster-attr':           createPatternEvaluator('contains-poster-attr', /poster\s*=\s*["']/i, 'No poster attribute found'),
  'contains-webp-source':           createPatternEvaluator('contains-webp-source', /type\s*=\s*["']image\/webp["']/i, 'No WebP source found'),
  'contains-aria-role':             createPatternEvaluator('contains-aria-role', /role\s*=\s*["']/i, 'No ARIA role attribute found'),
  'contains-aria-label':            createPatternEvaluator('contains-aria-label', /aria-label(ledby)?\s*=\s*["']/i, 'No aria-label found'),
  'contains-aria-live':             createPatternEvaluator('contains-aria-live', /aria-live\s*=\s*["']/i, 'No aria-live region found'),
  'contains-skip-link':             createPatternEvaluator('contains-skip-link', /(skip.*main|skip.*content|#main)/i, 'No skip-to-main-content link found'),
  'contains-meta-description':      createPatternEvaluator('contains-meta-description', /name\s*=\s*["']description["']/i, 'No meta description found'),
  'contains-meta-viewport':         createPatternEvaluator('contains-meta-viewport', /name\s*=\s*["']viewport["']/i, 'No meta viewport found'),
  'contains-meta-charset':          createPatternEvaluator('contains-meta-charset', /charset\s*=\s*["']?utf-?8/i, 'No meta charset found'),
  'contains-meta-robots':           createPatternEvaluator('contains-meta-robots', /name\s*=\s*["']robots["']/i, 'No meta robots found'),
  'contains-og-meta-tags':          createPatternEvaluator('contains-og-meta-tags', /property\s*=\s*["']og:/i, 'No Open Graph meta tags found'),
  'contains-twitter-meta-tags':     createPatternEvaluator('contains-twitter-meta-tags', /name\s*=\s*["']twitter:/i, 'No Twitter card meta tags found'),
  'contains-json-ld-script':        createPatternEvaluator('contains-json-ld-script', /application\/ld\+json/i, 'No JSON-LD script found'),
  'contains-canonical-link':        createPatternEvaluator('contains-canonical-link', /rel\s*=\s*["']canonical["']/i, 'No canonical link found'),
  'contains-sitemap-link':          createPatternEvaluator('contains-sitemap-link', /sitemap/i, 'No sitemap reference found'),
  'contains-popover-attr':          createPatternEvaluator('contains-popover-attr', /popover(\s|=|>)/i, 'No popover attribute found'),
  'contains-popovertarget-attr':    createPatternEvaluator('contains-popovertarget-attr', /popovertarget\s*=\s*["']/i, 'No popovertarget attribute found'),
  'contains-focus-visible-style':   createPatternEvaluator('contains-focus-visible-style', /focus-visible/i, 'No :focus-visible style found'),

  // ── CSS Pattern Evaluators ───────────────────────────────────────────────
  'contains-root-selector':                createPatternEvaluator('contains-root-selector', /:root/i, 'No :root selector found'),
  'contains-css-custom-properties':        createPatternEvaluator('contains-css-custom-properties', /--[a-zA-Z][a-zA-Z0-9-]*\s*:/i, 'No CSS custom properties found'),
  'contains-hsl-color':                    createPatternEvaluator('contains-hsl-color', /hsla?\s*\(/i, 'No HSL color function found'),
  'contains-oklch-color':                  createPatternEvaluator('contains-oklch-color', /oklch\s*\(/i, 'No oklch color function found'),
  'contains-color-scheme-property':        createPatternEvaluator('contains-color-scheme-property', /color-scheme\s*:/i, 'No color-scheme property found'),
  'contains-prefers-color-scheme-media':   createPatternEvaluator('contains-prefers-color-scheme-media', /prefers-color-scheme/i, 'No prefers-color-scheme media query found'),
  'contains-box-sizing-border-box':        createPatternEvaluator('contains-box-sizing-border-box', /box-sizing\s*:\s*border-box/i, 'No box-sizing: border-box found'),
  'contains-margin-property':              createPatternEvaluator('contains-margin-property', /margin(-(top|right|bottom|left))?\s*:/i, 'No margin property found'),
  'contains-padding-property':             createPatternEvaluator('contains-padding-property', /padding(-(top|right|bottom|left))?\s*:/i, 'No padding property found'),
  'contains-border-property':              createPatternEvaluator('contains-border-property', /border(-(top|right|bottom|left|width|style|color|radius))?\s*:/i, 'No border property found'),
  'contains-display-flex':                 createPatternEvaluator('contains-display-flex', /display\s*:\s*flex/i, 'No display: flex found'),
  'contains-gap-property':                 createPatternEvaluator('contains-gap-property', /gap\s*:/i, 'No gap property found'),
  'contains-flex-wrap':                    createPatternEvaluator('contains-flex-wrap', /flex-wrap\s*:/i, 'No flex-wrap found'),
  'contains-align-items-center':           createPatternEvaluator('contains-align-items-center', /align-items\s*:\s*center/i, 'No align-items: center found'),
  'contains-justify-content-center':       createPatternEvaluator('contains-justify-content-center', /justify-content\s*:\s*center/i, 'No justify-content: center found'),
  'contains-display-grid':                 createPatternEvaluator('contains-display-grid', /display\s*:\s*grid/i, 'No display: grid found'),
  'contains-grid-template-areas':          createPatternEvaluator('contains-grid-template-areas', /grid-template-areas\s*:/i, 'No grid-template-areas found'),
  'contains-minmax-function':              createPatternEvaluator('contains-minmax-function', /minmax\s*\(/i, 'No minmax() function found'),
  'contains-repeat-function':              createPatternEvaluator('contains-repeat-function', /repeat\s*\(/i, 'No repeat() function found'),
  'contains-auto-fill-or-fit':             createPatternEvaluator('contains-auto-fill-or-fit', /auto-(fill|fit)/i, 'No auto-fill/auto-fit found'),
  'contains-subgrid':                      createPatternEvaluator('contains-subgrid', /subgrid/i, 'No subgrid found'),
  'contains-grid-row-span':               createPatternEvaluator('contains-grid-row-span', /grid-row\s*:.*span/i, 'No grid-row: span found'),
  'contains-clamp-function':               createPatternEvaluator('contains-clamp-function', /clamp\s*\(/i, 'No clamp() function found'),
  'contains-font-face-rule':               createPatternEvaluator('contains-font-face-rule', /@font-face/i, 'No @font-face rule found'),
  'contains-font-variation-settings':      createPatternEvaluator('contains-font-variation-settings', /font-variation-settings\s*:/i, 'No font-variation-settings found'),
  'contains-line-height-property':         createPatternEvaluator('contains-line-height-property', /line-height\s*:/i, 'No line-height property found'),
  'contains-letter-spacing-property':      createPatternEvaluator('contains-letter-spacing-property', /letter-spacing\s*:/i, 'No letter-spacing property found'),
  'contains-ch-unit':                      createPatternEvaluator('contains-ch-unit', /\d+ch/i, 'No ch unit found'),
  'contains-keyframes-rule':               createPatternEvaluator('contains-keyframes-rule', /@keyframes/i, 'No @keyframes rule found'),
  'contains-animation-timing-function':    createPatternEvaluator('contains-animation-timing-function', /animation-timing-function\s*:/i, 'No animation-timing-function found'),
  'contains-animation-delay':              createPatternEvaluator('contains-animation-delay', /animation-delay\s*:/i, 'No animation-delay found'),
  'contains-transition-property':          createPatternEvaluator('contains-transition-property', /transition\s*:/i, 'No transition property found'),
  'contains-hover-selector':              createPatternEvaluator('contains-hover-selector', /:hover/i, 'No :hover selector found'),
  'contains-prefers-reduced-motion-media': createPatternEvaluator('contains-prefers-reduced-motion-media', /prefers-reduced-motion/i, 'No prefers-reduced-motion media query found'),
  'contains-transform-animation':          createPatternEvaluator('contains-transform-animation', /transform\s*:/i, 'No transform animation found'),
  'contains-opacity-animation':            createPatternEvaluator('contains-opacity-animation', /opacity\s*:/i, 'No opacity animation found'),
  'contains-container-query':              createPatternEvaluator('contains-container-query', /@container/i, 'No @container query found'),
  'contains-container-type':               createPatternEvaluator('contains-container-type', /container-type\s*:/i, 'No container-type property found'),
  'contains-has-selector':                 createPatternEvaluator('contains-has-selector', /:has\s*\(/i, 'No :has() selector found'),
  'contains-property-rule':                createPatternEvaluator('contains-property-rule', /@property/i, 'No @property rule found'),
  'contains-inherits-descriptor':          createPatternEvaluator('contains-inherits-descriptor', /inherits\s*:/i, 'No inherits descriptor found'),
  'contains-initial-value-descriptor':     createPatternEvaluator('contains-initial-value-descriptor', /initial-value\s*:/i, 'No initial-value descriptor found'),
  'contains-scoped-css-custom-properties': createPatternEvaluator('contains-scoped-css-custom-properties', /\.[a-zA-Z][^{]*\{[^}]*--[a-zA-Z]/i, 'No scoped CSS custom properties found'),
  'contains-animation-timeline-scroll':    createPatternEvaluator('contains-animation-timeline-scroll', /animation-timeline\s*:.*scroll/i, 'No animation-timeline: scroll() found'),
  'contains-view-timeline':                createPatternEvaluator('contains-view-timeline', /view-timeline/i, 'No view-timeline found'),
  'contains-animation-range':              createPatternEvaluator('contains-animation-range', /animation-range\s*:/i, 'No animation-range property found'),
  'contains-position-sticky':              createPatternEvaluator('contains-position-sticky', /position\s*:\s*sticky/i, 'No position: sticky found'),

  // ── JavaScript Pattern Evaluators ────────────────────────────────────────
  'contains-var-declaration':          createPatternEvaluator('contains-var-declaration', /\bvar\s+/i, 'No var declaration found'),
  'contains-let-declaration':          createPatternEvaluator('contains-let-declaration', /\blet\s+/i, 'No let declaration found'),
  'contains-const-declaration':        createPatternEvaluator('contains-const-declaration', /\bconst\s+/i, 'No const declaration found'),
  'contains-block-scope':             createPatternEvaluator('contains-block-scope', /\{[^}]*\b(let|const)\b/i, 'No block-scoped declarations found'),
  'contains-queryselector':            createPatternEvaluator('contains-queryselector', /querySelector\s*\(/i, 'No querySelector found'),
  'contains-queryselectorall':         createPatternEvaluator('contains-queryselectorall', /querySelectorAll\s*\(/i, 'No querySelectorAll found'),
  'contains-textcontent':              createPatternEvaluator('contains-textcontent', /textContent/i, 'No textContent usage found'),
  'contains-innerhtml':                createPatternEvaluator('contains-innerhtml', /innerHTML/i, 'No innerHTML usage found'),
  'contains-dataset':                  createPatternEvaluator('contains-dataset', /\.dataset\b/i, 'No dataset usage found'),
  'contains-addeventlistener-click':   createPatternEvaluator('contains-addeventlistener-click', /addEventListener\s*\(\s*['"]click['"]/i, 'No click addEventListener found'),
  'contains-classlist-toggle':         createPatternEvaluator('contains-classlist-toggle', /classList\.toggle/i, 'No classList.toggle found'),
  'contains-array-map':               createPatternEvaluator('contains-array-map', /\.map\s*\(/i, 'No .map() found'),
  'contains-array-filter':            createPatternEvaluator('contains-array-filter', /\.filter\s*\(/i, 'No .filter() found'),
  'contains-array-reduce':            createPatternEvaluator('contains-array-reduce', /\.reduce\s*\(/i, 'No .reduce() found'),
  'contains-array-flatmap':           createPatternEvaluator('contains-array-flatmap', /\.flatMap\s*\(/i, 'No .flatMap() found'),
  'contains-fetch-call':              createPatternEvaluator('contains-fetch-call', /fetch\s*\(/i, 'No fetch() call found'),
  'contains-async-function':          createPatternEvaluator('contains-async-function', /async\s+(function|\()/i, 'No async function found'),
  'contains-await-keyword':           createPatternEvaluator('contains-await-keyword', /\bawait\s+/i, 'No await keyword found'),
  'contains-try-catch':               createPatternEvaluator('contains-try-catch', /try\s*\{/i, 'No try/catch found'),
  'contains-promise-all':             createPatternEvaluator('contains-promise-all', /Promise\.all\s*\(/i, 'No Promise.all found'),
  'contains-loading-state-handling':   createPatternEvaluator('contains-loading-state-handling', /(loading|isLoading|setLoading)/i, 'No loading state handling found'),
  'contains-error-state-handling':     createPatternEvaluator('contains-error-state-handling', /(error|isError|setError|catch)/i, 'No error state handling found'),
  'contains-function-returning-object': createPatternEvaluator('contains-function-returning-object', /return\s*\{/i, 'No function returning object found'),
  'contains-closure-pattern':          createPatternEvaluator('contains-closure-pattern', /function.*\{[\s\S]*function/i, 'No closure pattern found'),
  'contains-memoize-function':         createPatternEvaluator('contains-memoize-function', /memoize/i, 'No memoize function found'),
  'contains-iife-pattern':            createPatternEvaluator('contains-iife-pattern', /\(\s*function/i, 'No IIFE pattern found'),
  'contains-addeventlistener-on-parent': createPatternEvaluator('contains-addeventlistener-on-parent', /addEventListener/i, 'No addEventListener on parent found'),
  'contains-event-target-check':       createPatternEvaluator('contains-event-target-check', /event\.target|e\.target/i, 'No event.target check found'),
  'contains-stoppropagation':          createPatternEvaluator('contains-stoppropagation', /stopPropagation/i, 'No stopPropagation found'),
  'contains-preventdefault':           createPatternEvaluator('contains-preventdefault', /preventDefault/i, 'No preventDefault found'),
  'contains-event-target':            createPatternEvaluator('contains-event-target', /event\.target|e\.target/i, 'No event.target usage found'),
  'contains-closest-method':          createPatternEvaluator('contains-closest-method', /\.closest\s*\(/i, 'No .closest() method found'),
  'contains-export-keyword':          createPatternEvaluator('contains-export-keyword', /\bexport\s+/i, 'No export keyword found'),
  'contains-import-keyword':          createPatternEvaluator('contains-import-keyword', /\bimport\s+/i, 'No import keyword found'),
  'contains-export-from':             createPatternEvaluator('contains-export-from', /export\s+.*\s+from/i, 'No re-export from found'),
  'contains-dynamic-import':          createPatternEvaluator('contains-dynamic-import', /import\s*\(/i, 'No dynamic import() found'),
  'contains-debounce-function':       createPatternEvaluator('contains-debounce-function', /debounce/i, 'No debounce function found'),
  'contains-throttle-function':       createPatternEvaluator('contains-throttle-function', /throttle/i, 'No throttle function found'),
  'contains-virtual-scroll-pattern':  createPatternEvaluator('contains-virtual-scroll-pattern', /(virtualScroll|virtualList|visibleItems|startIndex)/i, 'No virtual scroll pattern found'),
  'contains-performance-mark':        createPatternEvaluator('contains-performance-mark', /performance\.mark/i, 'No performance.mark() found'),
  'contains-performance-measure':     createPatternEvaluator('contains-performance-measure', /performance\.measure/i, 'No performance.measure() found'),
  'contains-intersection-observer':   createPatternEvaluator('contains-intersection-observer', /IntersectionObserver/i, 'No IntersectionObserver found'),
  'contains-localstorage-setitem':    createPatternEvaluator('contains-localstorage-setitem', /localStorage\.setItem/i, 'No localStorage.setItem found'),
  'contains-localstorage-getitem':    createPatternEvaluator('contains-localstorage-getitem', /localStorage\.getItem/i, 'No localStorage.getItem found'),
  'contains-json-stringify':          createPatternEvaluator('contains-json-stringify', /JSON\.stringify/i, 'No JSON.stringify found'),
  'contains-json-parse':             createPatternEvaluator('contains-json-parse', /JSON\.parse/i, 'No JSON.parse found'),
  'contains-clipboard-writetext':     createPatternEvaluator('contains-clipboard-writetext', /clipboard\.writeText|navigator\.clipboard/i, 'No Clipboard API usage found'),
  'contains-new-worker':             createPatternEvaluator('contains-new-worker', /new\s+Worker/i, 'No new Worker found'),
  'contains-postmessage':            createPatternEvaluator('contains-postmessage', /postMessage/i, 'No postMessage found'),
  'contains-hashchange-or-popstate': createPatternEvaluator('contains-hashchange-or-popstate', /(hashchange|popstate)/i, 'No hashchange/popstate listener found'),
  'contains-pushstate-or-hashbang':  createPatternEvaluator('contains-pushstate-or-hashbang', /(pushState|location\.hash)/i, 'No pushState or hash routing found'),
  'contains-subscribe-pattern':      createPatternEvaluator('contains-subscribe-pattern', /subscribe/i, 'No subscribe pattern found'),
  'contains-notify-or-dispatch':     createPatternEvaluator('contains-notify-or-dispatch', /(notify|dispatch)/i, 'No notify/dispatch pattern found'),
  'contains-component-factory':      createPatternEvaluator('contains-component-factory', /(createComponent|componentFactory|createElement)/i, 'No component factory found'),
  'contains-mount-unmount-hooks':    createPatternEvaluator('contains-mount-unmount-hooks', /(onMount|onUnmount|mount|unmount)/i, 'No mount/unmount hooks found'),

  // ── React Pattern Evaluators ─────────────────────────────────────────────
  'contains-react-functional-component': createPatternEvaluator('contains-react-functional-component', /(function\s+[A-Z]|const\s+[A-Z][a-zA-Z]*\s*=\s*(\(|props))/i, 'No React functional component found'),
  'contains-props-usage':               createPatternEvaluator('contains-props-usage', /(props\.|\{\s*\w+\s*\}\s*\)\s*(=>|\{))/i, 'No props usage found'),
  'contains-jsx-expression':            createPatternEvaluator('contains-jsx-expression', /\{[^}]*\}/i, 'No JSX expression found'),
  'contains-usestate-hook':             createPatternEvaluator('contains-usestate-hook', /useState\s*[<(]/i, 'No useState hook found'),
  'contains-setstate-call':             createPatternEvaluator('contains-setstate-call', /set[A-Z]\w*\s*\(/i, 'No setState call found'),
  'contains-controlled-input-pattern':  createPatternEvaluator('contains-controlled-input-pattern', /value\s*=\s*\{/i, 'No controlled input pattern found'),
  'contains-functional-setstate':       createPatternEvaluator('contains-functional-setstate', /set\w+\s*\(\s*(prev|old|current)/i, 'No functional setState found'),
  'contains-useeffect-hook':            createPatternEvaluator('contains-useeffect-hook', /useEffect\s*\(/i, 'No useEffect hook found'),
  'contains-useeffect-dependency-array': createPatternEvaluator('contains-useeffect-dependency-array', /useEffect\s*\([^)]*,\s*\[/i, 'No useEffect dependency array found'),
  'contains-useeffect-cleanup-return':  createPatternEvaluator('contains-useeffect-cleanup-return', /useEffect[\s\S]*return\s*(\(|function)/i, 'No useEffect cleanup return found'),
  'contains-custom-hook-named-usefetch': createPatternEvaluator('contains-custom-hook-named-usefetch', /function\s+useFetch|const\s+useFetch/i, 'No useFetch custom hook found'),
  'contains-custom-hook-named-uselocalstorage': createPatternEvaluator('contains-custom-hook-named-uselocalstorage', /function\s+useLocalStorage|const\s+useLocalStorage/i, 'No useLocalStorage custom hook found'),
  'contains-custom-hook-named-usedebounce': createPatternEvaluator('contains-custom-hook-named-usedebounce', /function\s+useDebounce|const\s+useDebounce/i, 'No useDebounce custom hook found'),
  'contains-loading-error-data-state':  createPatternEvaluator('contains-loading-error-data-state', /(loading|error|data)\s*[,}]/i, 'No loading/error/data state found'),
  'contains-settimeout-in-useeffect':   createPatternEvaluator('contains-settimeout-in-useeffect', /setTimeout/i, 'No setTimeout found'),
  'contains-createcontext':             createPatternEvaluator('contains-createcontext', /createContext/i, 'No createContext found'),
  'contains-context-provider':          createPatternEvaluator('contains-context-provider', /\.Provider/i, 'No Context Provider found'),
  'contains-usecontext-hook':           createPatternEvaluator('contains-usecontext-hook', /useContext\s*\(/i, 'No useContext hook found'),
  'contains-usememo-hook':             createPatternEvaluator('contains-usememo-hook', /useMemo\s*\(/i, 'No useMemo hook found'),
  'contains-react-memo':               createPatternEvaluator('contains-react-memo', /React\.memo|memo\s*\(/i, 'No React.memo found'),
  'contains-usecallback-hook':         createPatternEvaluator('contains-usecallback-hook', /useCallback\s*\(/i, 'No useCallback hook found'),
  'contains-usereducer-hook':          createPatternEvaluator('contains-usereducer-hook', /useReducer\s*\(/i, 'No useReducer hook found'),
  'contains-min-5-action-types':       createCountEvaluator('contains-min-5-action-types', /\bcase\s+['"][^'"]+['"]\s*:|type\s*:\s*['"][^'"]+['"]/gi, 5, 'Fewer than 5 action types found'),
  'contains-queryclient-instantiation': createPatternEvaluator('contains-queryclient-instantiation', /new\s+QueryClient/i, 'No QueryClient instantiation found'),
  'contains-queryclientprovider':      createPatternEvaluator('contains-queryclientprovider', /QueryClientProvider/i, 'No QueryClientProvider found'),
  'contains-usequery-hook':            createPatternEvaluator('contains-usequery-hook', /useQuery\s*[<(]/i, 'No useQuery hook found'),
  'contains-usemutation-hook':         createPatternEvaluator('contains-usemutation-hook', /useMutation\s*[<(]/i, 'No useMutation hook found'),
  'contains-oncancelmutate-or-optimistic': createPatternEvaluator('contains-oncancelmutate-or-optimistic', /(onMutate|optimistic)/i, 'No optimistic update pattern found'),
  'contains-useinfinitequery-hook':    createPatternEvaluator('contains-useinfinitequery-hook', /useInfiniteQuery/i, 'No useInfiniteQuery hook found'),
  'contains-render-from-rtl':         createPatternEvaluator('contains-render-from-rtl', /render\s*\(/i, 'No render() from RTL found'),
  'contains-expect-assertion':         createPatternEvaluator('contains-expect-assertion', /expect\s*\(/i, 'No expect assertion found'),
  'contains-userevent-import':         createPatternEvaluator('contains-userevent-import', /userEvent/i, 'No userEvent import found'),
  'contains-userevent-type-or-click':  createPatternEvaluator('contains-userevent-type-or-click', /userEvent\.(type|click)/i, 'No userEvent interaction found'),
  'contains-jest-mock-or-msw':         createPatternEvaluator('contains-jest-mock-or-msw', /(jest\.mock|setupServer|rest\.)/i, 'No jest mock or MSW found'),
  'contains-renderhook-from-rtl':      createPatternEvaluator('contains-renderhook-from-rtl', /renderHook/i, 'No renderHook found'),
  'contains-nextjs-app-dir':           createPatternEvaluator('contains-nextjs-app-dir', /app\/.*page\.(tsx|jsx)/i, 'No Next.js app directory found'),
  'contains-typescript-config':        createPatternEvaluator('contains-typescript-config', /tsconfig/i, 'No TypeScript config found'),
  'contains-tailwind-config':          createPatternEvaluator('contains-tailwind-config', /tailwind\.config/i, 'No Tailwind config found'),
  'contains-nextauth-config':          createPatternEvaluator('contains-nextauth-config', /NextAuth|authOptions/i, 'No NextAuth config found'),
  'contains-nextjs-middleware':        createPatternEvaluator('contains-nextjs-middleware', /middleware\.(ts|js)/i, 'No Next.js middleware found'),
  'contains-use-client-directive':     createPatternEvaluator('contains-use-client-directive', /['"]use client['"]/i, 'No "use client" directive found'),
  'contains-use-server-directive':     createPatternEvaluator('contains-use-server-directive', /['"]use server['"]/i, 'No "use server" directive found'),
  'contains-min-5-server-components':  createCountEvaluator('contains-min-5-server-components', /(function|const)\s+[A-Z][a-zA-Z]*\s*[\(=]/gi, 5, 'Fewer than 5 server components found'),
  'contains-next-themes-provider':     createPatternEvaluator('contains-next-themes-provider', /ThemeProvider|next-themes/i, 'No next-themes provider found'),
  'contains-framer-motion-import':     createPatternEvaluator('contains-framer-motion-import', /framer-motion/i, 'No framer-motion import found'),
  'contains-motion-component':         createPatternEvaluator('contains-motion-component', /<motion\./i, 'No motion component found'),

  // ── Count-based Evaluators ───────────────────────────────────────────────
  'contains-min-5-anchor-tags':             createCountEvaluator('contains-min-5-anchor-tags', /<a\s/gi, 5, 'Fewer than 5 anchor tags found'),
  'contains-min-3-source-tags':             createCountEvaluator('contains-min-3-source-tags', /<source\s/gi, 3, 'Fewer than 3 source tags found'),
  'contains-min-6-section-or-article-tags': createCountEvaluator('contains-min-6-section-or-article-tags', /<(section|article)(\s|>)/gi, 6, 'Fewer than 6 section/article tags found'),
  'contains-min-5-let-or-const':            createCountEvaluator('contains-min-5-let-or-const', /\b(let|const)\s+/gi, 5, 'Fewer than 5 let/const declarations found'),
  'contains-min-3-jsx-component-tags':      createCountEvaluator('contains-min-3-jsx-component-tags', /<[A-Z][a-zA-Z]*/gi, 3, 'Fewer than 3 JSX component tags found'),
};

export interface ValidationRequest {
  content: string;
  rules: string[];
}

export class RuleBasedValidator implements ValidatorStrategy {
  type: 'rule-based' = 'rule-based';

  /**
   * Evaluates raw content against a set of rules.
   * This implements the direct validation logic for the sandbox and other consumers.
   */
  validateContent({ content, rules }: ValidationRequest): ObjectiveValidationResult {
    const now = new Date().toISOString();
    const ruleResults: Record<string, boolean> = {};
    const evidence: RuleEvidence[] = [];
    const passedRules: string[] = [];
    const failedRules: string[] = [];
    // Ignore sample markup in comments without shifting evidence line numbers.
    let htmlSource: string | undefined;

    // Evaluate each rule
    for (const ruleId of rules) {
      // Verify rule exists in registry
      const ruleDef = getRuleById(ruleId);
      if (!ruleDef) {
        // Unknown rule — mark as failed
        ruleResults[ruleId] = false;
        failedRules.push(ruleId);
        evidence.push({
          kind: 'rule',
          collectedAt: now,
          ruleId,
          passed: false,
          snippet: `Rule "${ruleId}" not found in registry`,
        });
        continue;
      }

      // Check if evaluator is implemented
      const evaluator = evaluators[ruleId];
      if (!evaluator) {
        // Rule exists in registry but no evaluator yet — mark as failed
        ruleResults[ruleId] = false;
        failedRules.push(ruleId);
        evidence.push({
          kind: 'rule',
          collectedAt: now,
          ruleId,
          passed: false,
          snippet: `Rule "${ruleId}" has no evaluator implemented`,
        });
        continue;
      }

      // Run the evaluator
      const source = ruleDef.category === 'html'
        ? (htmlSource ??= content.replace(/<!--[\s\S]*?-->/g, match => match.replace(/[^\n]/g, ' ')))
        : content;
      const result = evaluator(source);
      ruleResults[ruleId] = result.passed;
      evidence.push(result);
      
      if (result.passed) {
        passedRules.push(ruleId);
      } else {
        failedRules.push(ruleId);
      }
    }

    const totalRules = rules.length;
    const passed = failedRules.length === 0 && totalRules > 0;
    const score = totalRules > 0 ? Math.round((passedRules.length / totalRules) * 100) : 0;
    const verdict = passed ? 'pass' : 'fail';

    return {
      objectiveId: 'sandbox', // Or passed in via context
      verdict,
      validationType: 'rule-based',
      ruleResults,
      evidence,
      passed,
      score,
      totalRules,
      passedRules,
      failedRules,
      validatedAt: now,
    };
  }

  /**
   * Implements the ValidatorStrategy contract for the broader architecture.
   */
  async validate(
    objective: ValidatedObjective,
    config: ObjectiveValidationConfig,
    context: ValidationContext
  ): Promise<ObjectiveValidationResult> {
    const rbConfig = config as RuleBasedValidationConfig;

    // Guard: no source content
    if (!context.sourceContent || Object.keys(context.sourceContent).length === 0) {
      return {
        objectiveId: objective.id,
        verdict: 'fail',
        validationType: 'rule-based',
        ruleResults: {},
        evidence: [],
        passed: false,
        score: 0,
        totalRules: 0,
        passedRules: [],
        failedRules: [],
        validatedAt: new Date().toISOString(),
      };
    }

    // Concatenate all source files for evaluation
    const combinedSource = Object.values(context.sourceContent).join('\n');

    // Run core logic
    const result = this.validateContent({
      content: combinedSource,
      rules: rbConfig.rules,
    });

    // Handle pass threshold (if any) and override the objectiveId
    const passedCount = result.passedRules?.length || 0;
    const threshold = rbConfig.passThreshold ?? rbConfig.rules.length;
    const passed = passedCount >= threshold;
    
    return {
      ...result,
      objectiveId: objective.id,
      verdict: passed ? 'pass' : 'fail',
      passed,
    };
  }
}

export const ruleBasedValidator = new RuleBasedValidator();

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Check if a rule ID has a registered evaluator */
export function hasEvaluator(ruleId: string): boolean {
  return ruleId in evaluators;
}

/** Get all rule IDs that have evaluators implemented */
export function getImplementedRuleIds(): string[] {
  return Object.keys(evaluators);
}

// So tests that import `validateContent` directly can use it
export const validateContent = ruleBasedValidator.validateContent.bind(ruleBasedValidator);
