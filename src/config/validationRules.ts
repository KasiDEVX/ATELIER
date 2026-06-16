// ─────────────────────────────────────────────────────────────────────────────
// Atelier Quest Validation — Rule Registry
// ─────────────────────────────────────────────────────────────────────────────
// Central registry of all deterministic validation rules.
// Rules are referenced by ID from objective validation configs.
//
// To add a new rule:
//   1. Add an entry to the appropriate category section below
//   2. Reference its ID in a quest objective's `validation.rules` array
//   3. Implement the evaluation logic in the future ruleBasedValidator
// ─────────────────────────────────────────────────────────────────────────────

import type { ValidationRule, ValidationRuleRegistry } from '../types/validation';


// ── HTML Rules ───────────────────────────────────────────────────────────────

const htmlRules: ValidationRule[] = [
  // Structure
  {
    id: 'html-valid-doctype',
    description: 'Document begins with a valid <!DOCTYPE html> declaration',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'fundamentals'],
  },
  {
    id: 'html-has-html-head-body',
    description: 'Document contains <html>, <head>, and <body> elements',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'fundamentals'],
  },
  {
    id: 'html-has-title',
    description: 'Document <head> contains a <title> element',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'seo'],
  },
  {
    id: 'html-has-meta-charset',
    description: 'Document includes <meta charset="utf-8"> or equivalent',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'encoding'],
  },
  {
    id: 'html-minimum-unique-words',
    description: 'HTML text content contains at least 15 unique words (excluding markup)',
    category: 'html',
    severity: 'required',
    tags: ['quality', 'content'],
  },

  // Forms
  {
    id: 'contains-form-tag',
    description: 'HTML contains a <form> element',
    category: 'html',
    severity: 'required',
    tags: ['forms'],
  },
  {
    id: 'contains-label-tag',
    description: 'HTML contains <label> elements',
    category: 'html',
    severity: 'required',
    tags: ['forms', 'accessibility'],
  },
  {
    id: 'label-for-every-input',
    description: 'Every <input> has an associated <label> via for/id pairing',
    category: 'html',
    severity: 'required',
    tags: ['forms', 'accessibility'],
  },
  {
    id: 'contains-input-types',
    description: 'Form uses multiple input types (text, email, password, etc.)',
    category: 'html',
    severity: 'required',
    tags: ['forms'],
  },
  {
    id: 'contains-email-input',
    description: 'Form includes an input[type="email"]',
    category: 'html',
    severity: 'required',
    tags: ['forms'],
  },
  {
    id: 'contains-fieldset',
    description: 'Form uses <fieldset> for logical grouping of related fields',
    category: 'html',
    severity: 'recommended',
    tags: ['forms', 'accessibility'],
  },
  {
    id: 'contains-legend',
    description: '<fieldset> contains a <legend> describing the group',
    category: 'html',
    severity: 'required',
    tags: ['forms', 'accessibility'],
  },

  // Semantics
  {
    id: 'html-uses-semantic-elements',
    description: 'Page uses <header>, <main>, <footer>, <article>, <section>, or <aside>',
    category: 'html',
    severity: 'required',
    tags: ['semantics'],
  },
  {
    id: 'html-single-h1',
    description: 'Page contains exactly one <h1> element',
    category: 'html',
    severity: 'recommended',
    tags: ['semantics', 'seo'],
  },
  {
    id: 'html-heading-hierarchy',
    description: 'Headings follow a logical hierarchy (no skipped levels)',
    category: 'html',
    severity: 'recommended',
    tags: ['semantics', 'accessibility'],
  },

  // Navigation
  {
    id: 'html-has-nav',
    description: 'Page includes a <nav> element',
    category: 'html',
    severity: 'required',
    tags: ['navigation', 'semantics'],
  },
  {
    id: 'html-links-have-href',
    description: 'All <a> elements have a valid href attribute',
    category: 'html',
    severity: 'required',
    tags: ['navigation'],
  },

  // Media
  {
    id: 'html-img-has-alt',
    description: 'All <img> elements have an alt attribute',
    category: 'html',
    severity: 'required',
    tags: ['media', 'accessibility'],
  },
  {
    id: 'html-uses-picture-element',
    description: 'Responsive images use the <picture> element with multiple <source>s',
    category: 'html',
    severity: 'recommended',
    tags: ['media', 'performance'],
  },

  // Tables
  {
    id: 'html-table-has-thead-tbody',
    description: 'Tables use <thead> and <tbody> for structure',
    category: 'html',
    severity: 'required',
    tags: ['tables', 'semantics'],
  },
  {
    id: 'html-table-has-scope',
    description: 'Table headers use scope="col" or scope="row"',
    category: 'html',
    severity: 'required',
    tags: ['tables', 'accessibility'],
  },

  // Accessibility
  {
    id: 'html-has-lang-attr',
    description: '<html> element has a lang attribute',
    category: 'html',
    severity: 'required',
    tags: ['accessibility', 'i18n'],
  },
  {
    id: 'html-has-skip-link',
    description: 'Page includes a "skip to main content" link',
    category: 'html',
    severity: 'recommended',
    tags: ['accessibility'],
  },

  // ── Quest objective contains-* rules (HTML) ────────────────────────────────

  // Document structure
  {
    id: 'contains-doctype',
    description: 'Document begins with a <!DOCTYPE html> declaration',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'fundamentals'],
  },
  {
    id: 'contains-html-tag',
    description: 'Document contains an <html> element',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'fundamentals'],
  },
  {
    id: 'contains-head-tag',
    description: 'Document contains a <head> element',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'fundamentals'],
  },
  {
    id: 'contains-body-tag',
    description: 'Document contains a <body> element',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'fundamentals'],
  },
  {
    id: 'contains-title-tag',
    description: 'Document contains a <title> element',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'seo'],
  },
  {
    id: 'contains-meta-tag',
    description: 'Document includes at least one <meta> tag',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'seo'],
  },
  {
    id: 'contains-meta-charset',
    description: 'Document includes a <meta charset> declaration',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'encoding'],
  },
  {
    id: 'contains-meta-viewport',
    description: 'Document includes a <meta name="viewport"> tag for responsive design',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'responsive'],
  },

  // Semantic landmark elements
  {
    id: 'contains-header-tag',
    description: 'Page contains a <header> element',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'landmarks'],
  },
  {
    id: 'contains-main-tag',
    description: 'Page contains a <main> element',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'landmarks'],
  },
  {
    id: 'contains-footer-tag',
    description: 'Page contains a <footer> element',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'landmarks'],
  },
  {
    id: 'contains-nav-tag',
    description: 'Page contains a <nav> element',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'navigation'],
  },
  {
    id: 'contains-section-tag',
    description: 'Page contains a <section> element',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'landmarks'],
  },
  {
    id: 'contains-article-tag',
    description: 'Page contains an <article> element',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'landmarks'],
  },
  {
    id: 'contains-aside-tag',
    description: 'Page contains an <aside> element',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'landmarks'],
  },
  {
    id: 'contains-heading-tag',
    description: 'Page contains at least one heading element (h1–h6)',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'structure'],
  },
  {
    id: 'contains-p-tag',
    description: 'Page contains <p> paragraph elements',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'content'],
  },

  // Links & navigation
  {
    id: 'contains-min-5-anchor-tags',
    description: 'Page contains at least 5 <a> anchor elements',
    category: 'html',
    severity: 'required',
    tags: ['navigation', 'content'],
  },
  {
    id: 'contains-hash-href-anchor',
    description: 'Page contains an anchor with a hash (#) href for in-page navigation',
    category: 'html',
    severity: 'required',
    tags: ['navigation'],
  },
  {
    id: 'contains-skip-link',
    description: 'Page includes a "skip to content" accessibility link',
    category: 'html',
    severity: 'required',
    tags: ['accessibility', 'navigation'],
  },
  {
    id: 'contains-noopener-noreferrer',
    description: 'External links include rel="noopener noreferrer" for security',
    category: 'html',
    severity: 'required',
    tags: ['security', 'links'],
  },

  // Content grouping
  {
    id: 'contains-min-6-section-or-article-tags',
    description: 'Page contains at least 6 <section> or <article> elements',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'structure'],
  },
  {
    id: 'contains-figure-tag',
    description: 'Page uses <figure> to wrap self-contained content',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'media'],
  },
  {
    id: 'contains-figcaption-tag',
    description: 'Page uses <figcaption> to caption a <figure>',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'media'],
  },
  {
    id: 'contains-time-tag',
    description: 'Page uses a <time> element for dates or times',
    category: 'html',
    severity: 'required',
    tags: ['semantics'],
  },
  {
    id: 'contains-datetime-attr',
    description: '<time> element includes a machine-readable datetime attribute',
    category: 'html',
    severity: 'required',
    tags: ['semantics'],
  },
  {
    id: 'contains-details-tag',
    description: 'Page uses a <details> disclosure element',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'semantics'],
  },
  {
    id: 'contains-summary-tag',
    description: 'Page uses a <summary> element inside <details>',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'semantics'],
  },
  {
    id: 'html-details-count-2',
    description: 'Page contains at least two <details> disclosure elements',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'semantics'],
  },
  {
    id: 'html-summary-count-2',
    description: 'Page contains at least two <summary> heading elements',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'semantics'],
  },
  {
    id: 'html-text-length-100',
    description: 'Page contains at least 100 characters of text content',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'semantics'],
  },
  {
    id: 'html-details-contains-summary',
    description: '<summary> element is nested inside a <details> element',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'semantics'],
  },
  {
    id: 'html-nav-contains-links',
    description: '<nav> element contains at least 5 links',
    category: 'html',
    severity: 'required',
    tags: ['semantics', 'structure'],
  },
  {
    id: 'html-fieldset-contains-legend',
    description: '<fieldset> element contains a nested <legend> element',
    category: 'html',
    severity: 'required',
    tags: ['forms', 'accessibility'],
  },
  {
    id: 'html-video-contains-track',
    description: '<video> element contains a nested <track> element for subtitles/captions',
    category: 'html',
    severity: 'required',
    tags: ['multimedia', 'accessibility'],
  },
  {
    id: 'html-picture-contains-source',
    description: '<picture> element contains nested <source> elements',
    category: 'html',
    severity: 'required',
    tags: ['multimedia', 'responsive'],
  },
  {
    id: 'html-head-and-body-order',
    description: '<head> element is defined before <body> element inside <html>',
    category: 'html',
    severity: 'required',
    tags: ['structure', 'fundamentals'],
  },
  {
    id: 'contains-dialog-tag',
    description: 'Page uses a <dialog> element for modal or non-modal dialogs',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'semantics'],
  },

  // Buttons & forms
  {
    id: 'contains-button-tag',
    description: 'Page contains a <button> element',
    category: 'html',
    severity: 'required',
    tags: ['forms', 'interactive'],
  },
  {
    id: 'contains-popover-attr',
    description: 'Element uses the popover attribute for popover behaviour',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'modern'],
  },
  {
    id: 'contains-popovertarget-attr',
    description: 'Button uses the popovertarget attribute to toggle a popover',
    category: 'html',
    severity: 'required',
    tags: ['interactive', 'modern'],
  },

  // Media
  {
    id: 'contains-img-with-alt',
    description: '<img> elements include an alt attribute for accessibility',
    category: 'html',
    severity: 'required',
    tags: ['media', 'accessibility'],
  },
  {
    id: 'contains-picture-tag',
    description: 'Page uses a <picture> element for responsive images',
    category: 'html',
    severity: 'required',
    tags: ['media', 'responsive'],
  },
  {
    id: 'contains-webp-source',
    description: '<picture> includes a <source> with a WebP image format',
    category: 'html',
    severity: 'required',
    tags: ['media', 'performance'],
  },
  {
    id: 'contains-video-tag',
    description: 'Page includes a <video> element',
    category: 'html',
    severity: 'required',
    tags: ['media'],
  },
  {
    id: 'contains-audio-tag',
    description: 'Page includes an <audio> element',
    category: 'html',
    severity: 'required',
    tags: ['media'],
  },
  {
    id: 'contains-controls-attr',
    description: 'Media element includes the controls attribute',
    category: 'html',
    severity: 'required',
    tags: ['media', 'accessibility'],
  },
  {
    id: 'contains-poster-attr',
    description: '<video> element includes a poster attribute',
    category: 'html',
    severity: 'required',
    tags: ['media'],
  },
  {
    id: 'contains-track-tag',
    description: '<video> or <audio> includes a <track> element for captions or subtitles',
    category: 'html',
    severity: 'required',
    tags: ['media', 'accessibility'],
  },
  {
    id: 'contains-min-3-source-tags',
    description: 'Media or picture element contains at least 3 <source> elements',
    category: 'html',
    severity: 'required',
    tags: ['media', 'responsive'],
  },

  // Tables
  {
    id: 'contains-thead-tag',
    description: 'Table includes a <thead> section',
    category: 'html',
    severity: 'required',
    tags: ['tables', 'semantics'],
  },
  {
    id: 'contains-tbody-tag',
    description: 'Table includes a <tbody> section',
    category: 'html',
    severity: 'required',
    tags: ['tables', 'semantics'],
  },
  {
    id: 'contains-tfoot-tag',
    description: 'Table includes a <tfoot> section',
    category: 'html',
    severity: 'required',
    tags: ['tables', 'semantics'],
  },
  {
    id: 'contains-th-scope-col',
    description: 'Table header cells use scope="col"',
    category: 'html',
    severity: 'required',
    tags: ['tables', 'accessibility'],
  },
  {
    id: 'contains-th-scope-row',
    description: 'Table header cells use scope="row"',
    category: 'html',
    severity: 'required',
    tags: ['tables', 'accessibility'],
  },
  {
    id: 'contains-colspan-attr',
    description: 'Table cell uses a colspan attribute',
    category: 'html',
    severity: 'required',
    tags: ['tables'],
  },
  {
    id: 'contains-rowspan-attr',
    description: 'Table cell uses a rowspan attribute',
    category: 'html',
    severity: 'required',
    tags: ['tables'],
  },

  // Accessibility / ARIA
  {
    id: 'contains-aria-label',
    description: 'Element uses aria-label for accessible naming',
    category: 'html',
    severity: 'required',
    tags: ['accessibility', 'aria'],
  },
  {
    id: 'contains-aria-role',
    description: 'Element uses an explicit ARIA role attribute',
    category: 'html',
    severity: 'required',
    tags: ['accessibility', 'aria'],
  },
  {
    id: 'contains-aria-live',
    description: 'Page includes an aria-live region for dynamic content announcements',
    category: 'html',
    severity: 'required',
    tags: ['accessibility', 'aria'],
  },
  {
    id: 'contains-focus-visible-style',
    description: 'Interactive elements have visible :focus or :focus-visible styles',
    category: 'html',
    severity: 'required',
    tags: ['accessibility', 'focus'],
  },

  // SEO & meta
  {
    id: 'contains-meta-description',
    description: 'Document includes <meta name="description"> for SEO',
    category: 'html',
    severity: 'required',
    tags: ['seo', 'meta'],
  },
  {
    id: 'contains-meta-robots',
    description: 'Document includes <meta name="robots"> for crawler directives',
    category: 'html',
    severity: 'required',
    tags: ['seo', 'meta'],
  },
  {
    id: 'contains-canonical-link',
    description: 'Document includes a <link rel="canonical"> tag',
    category: 'html',
    severity: 'required',
    tags: ['seo', 'meta'],
  },
  {
    id: 'contains-og-meta-tags',
    description: 'Document includes Open Graph <meta property="og:*"> tags',
    category: 'html',
    severity: 'required',
    tags: ['seo', 'social'],
  },
  {
    id: 'contains-twitter-meta-tags',
    description: 'Document includes Twitter Card <meta name="twitter:*"> tags',
    category: 'html',
    severity: 'required',
    tags: ['seo', 'social'],
  },
  {
    id: 'contains-json-ld-script',
    description: 'Document includes a <script type="application/ld+json"> for structured data',
    category: 'html',
    severity: 'required',
    tags: ['seo', 'structured-data'],
  },
  {
    id: 'contains-sitemap-link',
    description: 'Document or site references an XML sitemap',
    category: 'html',
    severity: 'required',
    tags: ['seo'],
  },
];


// ── CSS Rules ────────────────────────────────────────────────────────────────

const cssRules: ValidationRule[] = [
  {
    id: 'css-uses-flexbox',
    description: 'Stylesheet uses display: flex for layout',
    category: 'css',
    severity: 'required',
    tags: ['layout'],
  },
  {
    id: 'css-uses-grid',
    description: 'Stylesheet uses display: grid for layout',
    category: 'css',
    severity: 'required',
    tags: ['layout'],
  },
  {
    id: 'css-responsive-media-query',
    description: 'Includes at least one @media query for responsive design',
    category: 'css',
    severity: 'required',
    tags: ['responsive'],
  },
  {
    id: 'css-uses-custom-properties',
    description: 'Stylesheet defines and uses CSS custom properties (--var)',
    category: 'css',
    severity: 'recommended',
    tags: ['architecture', 'theming'],
  },
  {
    id: 'css-no-important',
    description: 'Stylesheet avoids !important declarations',
    category: 'css',
    severity: 'recommended',
    tags: ['quality'],
  },
  {
    id: 'css-uses-transitions',
    description: 'Includes CSS transition or animation properties',
    category: 'css',
    severity: 'recommended',
    tags: ['interaction', 'animation'],
  },
  {
    id: 'css-uses-relative-units',
    description: 'Uses rem/em/% instead of fixed px for font sizes',
    category: 'css',
    severity: 'recommended',
    tags: ['accessibility', 'responsive'],
  },

  // ── Quest objective contains-* rules (CSS) ─────────────────────────────────

  // Layout — Flexbox
  {
    id: 'contains-display-flex',
    description: 'Stylesheet uses display: flex',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'flexbox'],
  },
  {
    id: 'contains-align-items-center',
    description: 'Stylesheet uses align-items: center',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'flexbox'],
  },
  {
    id: 'contains-justify-content-center',
    description: 'Stylesheet uses justify-content: center',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'flexbox'],
  },
  {
    id: 'contains-flex-wrap',
    description: 'Stylesheet uses flex-wrap for wrapping flex items',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'flexbox', 'responsive'],
  },
  {
    id: 'contains-gap-property',
    description: 'Stylesheet uses the gap property for spacing in flex or grid',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'spacing'],
  },

  // Layout — Grid
  {
    id: 'contains-display-grid',
    description: 'Stylesheet uses display: grid',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'grid'],
  },
  {
    id: 'contains-grid-template-areas',
    description: 'Stylesheet uses grid-template-areas for named grid regions',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'grid'],
  },
  {
    id: 'contains-repeat-function',
    description: 'Stylesheet uses repeat() function in grid definitions',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'grid'],
  },
  {
    id: 'contains-minmax-function',
    description: 'Stylesheet uses minmax() for flexible grid tracks',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'grid', 'responsive'],
  },
  {
    id: 'contains-auto-fill-or-fit',
    description: 'Stylesheet uses auto-fill or auto-fit for responsive grids',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'grid', 'responsive'],
  },
  {
    id: 'contains-subgrid',
    description: 'Stylesheet uses subgrid for nested grid alignment',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'grid', 'modern'],
  },
  {
    id: 'contains-grid-row-span',
    description: 'Grid item spans multiple rows',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'grid'],
  },

  // Box model & spacing
  {
    id: 'contains-box-sizing-border-box',
    description: 'Stylesheet sets box-sizing: border-box',
    category: 'css',
    severity: 'required',
    tags: ['box-model', 'fundamentals'],
  },
  {
    id: 'contains-margin-property',
    description: 'Stylesheet uses margin for spacing',
    category: 'css',
    severity: 'required',
    tags: ['box-model', 'spacing'],
  },
  {
    id: 'contains-padding-property',
    description: 'Stylesheet uses padding for internal spacing',
    category: 'css',
    severity: 'required',
    tags: ['box-model', 'spacing'],
  },
  {
    id: 'contains-border-property',
    description: 'Stylesheet uses border properties',
    category: 'css',
    severity: 'required',
    tags: ['box-model'],
  },

  // Typography
  {
    id: 'contains-font-face-rule',
    description: 'Stylesheet includes an @font-face rule for custom fonts',
    category: 'css',
    severity: 'required',
    tags: ['typography'],
  },
  {
    id: 'contains-font-variation-settings',
    description: 'Stylesheet uses font-variation-settings for variable fonts',
    category: 'css',
    severity: 'required',
    tags: ['typography', 'modern'],
  },
  {
    id: 'contains-line-height-property',
    description: 'Stylesheet sets line-height for readability',
    category: 'css',
    severity: 'required',
    tags: ['typography'],
  },
  {
    id: 'contains-letter-spacing-property',
    description: 'Stylesheet uses letter-spacing for typographic control',
    category: 'css',
    severity: 'required',
    tags: ['typography'],
  },
  {
    id: 'contains-ch-unit',
    description: 'Stylesheet uses ch units for character-based sizing',
    category: 'css',
    severity: 'required',
    tags: ['typography', 'units'],
  },
  {
    id: 'contains-clamp-function',
    description: 'Stylesheet uses clamp() for fluid responsive values',
    category: 'css',
    severity: 'required',
    tags: ['typography', 'responsive'],
  },

  // Colors & theming
  {
    id: 'contains-hsl-color',
    description: 'Stylesheet uses hsl() or hsla() color notation',
    category: 'css',
    severity: 'required',
    tags: ['color', 'theming'],
  },
  {
    id: 'contains-oklch-color',
    description: 'Stylesheet uses oklch() for perceptually uniform colors',
    category: 'css',
    severity: 'required',
    tags: ['color', 'modern'],
  },
  {
    id: 'contains-color-scheme-property',
    description: 'Stylesheet sets color-scheme for light/dark mode support',
    category: 'css',
    severity: 'required',
    tags: ['color', 'theming'],
  },

  // Custom properties
  {
    id: 'contains-css-custom-properties',
    description: 'Stylesheet defines CSS custom properties (--*)',
    category: 'css',
    severity: 'required',
    tags: ['architecture', 'custom-properties'],
  },
  {
    id: 'contains-root-selector',
    description: 'Stylesheet uses :root selector for global custom properties',
    category: 'css',
    severity: 'required',
    tags: ['architecture', 'custom-properties'],
  },
  {
    id: 'contains-scoped-css-custom-properties',
    description: 'Stylesheet uses scoped (non-:root) custom properties',
    category: 'css',
    severity: 'required',
    tags: ['architecture', 'custom-properties'],
  },

  // @property & registered custom properties
  {
    id: 'contains-property-rule',
    description: 'Stylesheet uses @property rule for typed custom properties',
    category: 'css',
    severity: 'required',
    tags: ['custom-properties', 'modern'],
  },
  {
    id: 'contains-inherits-descriptor',
    description: '@property rule includes an inherits descriptor',
    category: 'css',
    severity: 'required',
    tags: ['custom-properties', 'modern'],
  },
  {
    id: 'contains-initial-value-descriptor',
    description: '@property rule includes an initial-value descriptor',
    category: 'css',
    severity: 'required',
    tags: ['custom-properties', 'modern'],
  },

  // Animations & transitions
  {
    id: 'contains-transition-property',
    description: 'Stylesheet uses transition for smooth property changes',
    category: 'css',
    severity: 'required',
    tags: ['animation', 'interaction'],
  },
  {
    id: 'contains-keyframes-rule',
    description: 'Stylesheet defines @keyframes for CSS animations',
    category: 'css',
    severity: 'required',
    tags: ['animation'],
  },
  {
    id: 'contains-animation-timing-function',
    description: 'Animation uses a custom timing function or easing',
    category: 'css',
    severity: 'required',
    tags: ['animation'],
  },
  {
    id: 'contains-animation-delay',
    description: 'Stylesheet uses animation-delay for staggered effects',
    category: 'css',
    severity: 'required',
    tags: ['animation'],
  },
  {
    id: 'contains-transform-animation',
    description: 'Animation uses CSS transform properties',
    category: 'css',
    severity: 'required',
    tags: ['animation', 'performance'],
  },
  {
    id: 'contains-opacity-animation',
    description: 'Animation targets the opacity property',
    category: 'css',
    severity: 'required',
    tags: ['animation', 'performance'],
  },

  // Scroll-driven animations
  {
    id: 'contains-animation-timeline-scroll',
    description: 'Stylesheet uses animation-timeline: scroll() for scroll-driven animation',
    category: 'css',
    severity: 'required',
    tags: ['animation', 'scroll', 'modern'],
  },
  {
    id: 'contains-animation-range',
    description: 'Stylesheet uses animation-range to define scroll-based keyframe bounds',
    category: 'css',
    severity: 'required',
    tags: ['animation', 'scroll', 'modern'],
  },
  {
    id: 'contains-view-timeline',
    description: 'Stylesheet uses view-timeline for element-based scroll tracking',
    category: 'css',
    severity: 'required',
    tags: ['animation', 'scroll', 'modern'],
  },

  // Selectors & pseudo-classes
  {
    id: 'contains-hover-selector',
    description: 'Stylesheet includes :hover pseudo-class styles',
    category: 'css',
    severity: 'required',
    tags: ['interaction', 'selectors'],
  },
  {
    id: 'contains-has-selector',
    description: 'Stylesheet uses the :has() relational pseudo-class',
    category: 'css',
    severity: 'required',
    tags: ['selectors', 'modern'],
  },

  // Responsive & container queries
  {
    id: 'contains-container-type',
    description: 'Stylesheet sets container-type for container queries',
    category: 'css',
    severity: 'required',
    tags: ['responsive', 'container-queries'],
  },
  {
    id: 'contains-container-query',
    description: 'Stylesheet uses @container for container-query-based styles',
    category: 'css',
    severity: 'required',
    tags: ['responsive', 'container-queries'],
  },

  // Accessibility & preferences
  {
    id: 'contains-prefers-color-scheme-media',
    description: 'Stylesheet uses @media (prefers-color-scheme) for light/dark theming',
    category: 'css',
    severity: 'required',
    tags: ['accessibility', 'theming'],
  },
  {
    id: 'contains-prefers-reduced-motion-media',
    description: 'Stylesheet uses @media (prefers-reduced-motion) to respect user preferences',
    category: 'css',
    severity: 'required',
    tags: ['accessibility', 'animation'],
  },

  // Positioning
  {
    id: 'contains-position-sticky',
    description: 'Stylesheet uses position: sticky',
    category: 'css',
    severity: 'required',
    tags: ['layout', 'positioning'],
  },
];


// ── JavaScript Rules ─────────────────────────────────────────────────────────

const jsRules: ValidationRule[] = [
  {
    id: 'js-no-var',
    description: 'No var declarations — uses let/const exclusively',
    category: 'js',
    severity: 'recommended',
    tags: ['modern', 'quality'],
  },
  {
    id: 'js-uses-event-listener',
    description: 'Uses addEventListener instead of inline on* handlers',
    category: 'js',
    severity: 'required',
    tags: ['dom', 'best-practices'],
  },
  {
    id: 'js-uses-strict-equality',
    description: 'Uses === and !== instead of == and !=',
    category: 'js',
    severity: 'recommended',
    tags: ['quality'],
  },
  {
    id: 'js-uses-arrow-functions',
    description: 'Uses arrow function syntax where appropriate',
    category: 'js',
    severity: 'recommended',
    tags: ['modern'],
  },
  {
    id: 'js-uses-template-literals',
    description: 'Uses template literals instead of string concatenation',
    category: 'js',
    severity: 'recommended',
    tags: ['modern'],
  },
  {
    id: 'js-uses-async-await',
    description: 'Uses async/await for asynchronous operations',
    category: 'js',
    severity: 'recommended',
    tags: ['async', 'modern'],
  },
  {
    id: 'js-uses-fetch-api',
    description: 'Uses the Fetch API for HTTP requests',
    category: 'js',
    severity: 'required',
    tags: ['networking'],
  },
  {
    id: 'js-dom-manipulation',
    description: 'Demonstrates DOM manipulation (querySelector, createElement, etc.)',
    category: 'js',
    severity: 'required',
    tags: ['dom'],
  },
  {
    id: 'js-error-handling',
    description: 'Includes try/catch error handling',
    category: 'js',
    severity: 'recommended',
    tags: ['reliability'],
  },

  // ── Quest objective contains-* rules (JS) ──────────────────────────────────

  // Declarations & scope
  {
    id: 'contains-var-declaration',
    description: 'Code uses a var declaration',
    category: 'js',
    severity: 'required',
    tags: ['declarations', 'fundamentals'],
  },
  {
    id: 'contains-let-declaration',
    description: 'Code uses a let declaration for block-scoped variables',
    category: 'js',
    severity: 'required',
    tags: ['declarations', 'modern'],
  },
  {
    id: 'contains-const-declaration',
    description: 'Code uses a const declaration for immutable bindings',
    category: 'js',
    severity: 'required',
    tags: ['declarations', 'modern'],
  },
  {
    id: 'contains-block-scope',
    description: 'Code demonstrates block scoping with let or const inside a block',
    category: 'js',
    severity: 'required',
    tags: ['scope', 'fundamentals'],
  },
  {
    id: 'contains-min-5-let-or-const',
    description: 'Code contains at least 5 let or const declarations',
    category: 'js',
    severity: 'required',
    tags: ['declarations'],
  },

  // Functions & patterns
  {
    id: 'contains-closure-pattern',
    description: 'Code demonstrates a closure pattern',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'functions'],
  },
  {
    id: 'contains-iife-pattern',
    description: 'Code uses an IIFE (Immediately Invoked Function Expression)',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'functions'],
  },
  {
    id: 'contains-function-returning-object',
    description: 'Function returns an object (factory or module pattern)',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'functions'],
  },
  {
    id: 'contains-component-factory',
    description: 'Code uses a factory function to create component-like objects',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'architecture'],
  },
  {
    id: 'contains-debounce-function',
    description: 'Code implements or uses a debounce function',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'performance'],
  },
  {
    id: 'contains-throttle-function',
    description: 'Code implements or uses a throttle function',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'performance'],
  },
  {
    id: 'contains-memoize-function',
    description: 'Code implements or uses a memoization function',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'performance'],
  },
  {
    id: 'contains-subscribe-pattern',
    description: 'Code implements a subscribe/observer pattern',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'architecture'],
  },
  {
    id: 'contains-notify-or-dispatch',
    description: 'Code uses a notify or dispatch mechanism for observer pattern',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'architecture'],
  },

  // Arrays & iteration
  {
    id: 'contains-array-map',
    description: 'Code uses Array.prototype.map()',
    category: 'js',
    severity: 'required',
    tags: ['arrays', 'functional'],
  },
  {
    id: 'contains-array-filter',
    description: 'Code uses Array.prototype.filter()',
    category: 'js',
    severity: 'required',
    tags: ['arrays', 'functional'],
  },
  {
    id: 'contains-array-reduce',
    description: 'Code uses Array.prototype.reduce()',
    category: 'js',
    severity: 'required',
    tags: ['arrays', 'functional'],
  },
  {
    id: 'contains-array-flatmap',
    description: 'Code uses Array.prototype.flatMap()',
    category: 'js',
    severity: 'required',
    tags: ['arrays', 'functional'],
  },

  // DOM manipulation
  {
    id: 'contains-queryselector',
    description: 'Code uses document.querySelector()',
    category: 'js',
    severity: 'required',
    tags: ['dom'],
  },
  {
    id: 'contains-queryselectorall',
    description: 'Code uses document.querySelectorAll()',
    category: 'js',
    severity: 'required',
    tags: ['dom'],
  },
  {
    id: 'contains-innerhtml',
    description: 'Code uses innerHTML to set element content',
    category: 'js',
    severity: 'required',
    tags: ['dom'],
  },
  {
    id: 'contains-textcontent',
    description: 'Code uses textContent for safe text insertion',
    category: 'js',
    severity: 'required',
    tags: ['dom'],
  },
  {
    id: 'contains-classlist-toggle',
    description: 'Code uses classList.toggle() for class manipulation',
    category: 'js',
    severity: 'required',
    tags: ['dom', 'interaction'],
  },
  {
    id: 'contains-dataset',
    description: 'Code accesses data-* attributes via element.dataset',
    category: 'js',
    severity: 'required',
    tags: ['dom'],
  },
  {
    id: 'contains-closest-method',
    description: 'Code uses Element.closest() for ancestor traversal',
    category: 'js',
    severity: 'required',
    tags: ['dom', 'traversal'],
  },

  // Events
  {
    id: 'contains-addeventlistener-click',
    description: 'Code registers a click event via addEventListener',
    category: 'js',
    severity: 'required',
    tags: ['events', 'dom'],
  },
  {
    id: 'contains-addeventlistener-on-parent',
    description: 'Code uses event delegation by listening on a parent element',
    category: 'js',
    severity: 'required',
    tags: ['events', 'patterns'],
  },
  {
    id: 'contains-event-target',
    description: 'Code accesses event.target in an event handler',
    category: 'js',
    severity: 'required',
    tags: ['events'],
  },
  {
    id: 'contains-event-target-check',
    description: 'Code checks event.target identity (e.g. matches, tagName, dataset)',
    category: 'js',
    severity: 'required',
    tags: ['events', 'delegation'],
  },
  {
    id: 'contains-preventdefault',
    description: 'Code calls event.preventDefault()',
    category: 'js',
    severity: 'required',
    tags: ['events', 'forms'],
  },
  {
    id: 'contains-stoppropagation',
    description: 'Code calls event.stopPropagation()',
    category: 'js',
    severity: 'required',
    tags: ['events'],
  },

  // Async & networking
  {
    id: 'contains-fetch-call',
    description: 'Code uses the fetch() API for HTTP requests',
    category: 'js',
    severity: 'required',
    tags: ['async', 'networking'],
  },
  {
    id: 'contains-async-function',
    description: 'Code declares an async function',
    category: 'js',
    severity: 'required',
    tags: ['async', 'modern'],
  },
  {
    id: 'contains-await-keyword',
    description: 'Code uses the await keyword',
    category: 'js',
    severity: 'required',
    tags: ['async', 'modern'],
  },
  {
    id: 'contains-promise-all',
    description: 'Code uses Promise.all() for parallel async operations',
    category: 'js',
    severity: 'required',
    tags: ['async', 'patterns'],
  },
  {
    id: 'contains-try-catch',
    description: 'Code uses try/catch for error handling',
    category: 'js',
    severity: 'required',
    tags: ['error-handling'],
  },
  {
    id: 'contains-loading-state-handling',
    description: 'Code handles a loading state during async operations',
    category: 'js',
    severity: 'required',
    tags: ['async', 'ux'],
  },
  {
    id: 'contains-error-state-handling',
    description: 'Code handles an error state in the UI',
    category: 'js',
    severity: 'required',
    tags: ['error-handling', 'ux'],
  },

  // JSON & data
  {
    id: 'contains-json-parse',
    description: 'Code uses JSON.parse() to deserialize data',
    category: 'js',
    severity: 'required',
    tags: ['data', 'serialization'],
  },
  {
    id: 'contains-json-stringify',
    description: 'Code uses JSON.stringify() to serialize data',
    category: 'js',
    severity: 'required',
    tags: ['data', 'serialization'],
  },

  // Storage
  {
    id: 'contains-localstorage-setitem',
    description: 'Code uses localStorage.setItem() to persist data',
    category: 'js',
    severity: 'required',
    tags: ['storage'],
  },
  {
    id: 'contains-localstorage-getitem',
    description: 'Code uses localStorage.getItem() to retrieve data',
    category: 'js',
    severity: 'required',
    tags: ['storage'],
  },

  // Modules
  {
    id: 'contains-import-keyword',
    description: 'Code uses import for ES module imports',
    category: 'js',
    severity: 'required',
    tags: ['modules', 'modern'],
  },
  {
    id: 'contains-export-keyword',
    description: 'Code uses export for ES module exports',
    category: 'js',
    severity: 'required',
    tags: ['modules', 'modern'],
  },
  {
    id: 'contains-export-from',
    description: 'Code uses export ... from for re-exporting modules',
    category: 'js',
    severity: 'required',
    tags: ['modules', 'modern'],
  },
  {
    id: 'contains-dynamic-import',
    description: 'Code uses dynamic import() for code splitting',
    category: 'js',
    severity: 'required',
    tags: ['modules', 'performance'],
  },

  // Clipboard
  {
    id: 'contains-clipboard-writetext',
    description: 'Code uses navigator.clipboard.writeText() for copy-to-clipboard',
    category: 'js',
    severity: 'required',
    tags: ['api', 'interaction'],
  },

  // Intersection Observer
  {
    id: 'contains-intersection-observer',
    description: 'Code uses IntersectionObserver for visibility detection',
    category: 'js',
    severity: 'required',
    tags: ['api', 'performance'],
  },

  // Web Workers
  {
    id: 'contains-new-worker',
    description: 'Code creates a new Worker for background processing',
    category: 'js',
    severity: 'required',
    tags: ['workers', 'performance'],
  },
  {
    id: 'contains-postmessage',
    description: 'Code uses postMessage for worker or cross-origin communication',
    category: 'js',
    severity: 'required',
    tags: ['workers', 'messaging'],
  },

  // Performance
  {
    id: 'contains-performance-mark',
    description: 'Code uses performance.mark() for custom timing marks',
    category: 'js',
    severity: 'required',
    tags: ['performance', 'profiling'],
  },
  {
    id: 'contains-performance-measure',
    description: 'Code uses performance.measure() to measure between marks',
    category: 'js',
    severity: 'required',
    tags: ['performance', 'profiling'],
  },

  // Routing
  {
    id: 'contains-hashchange-or-popstate',
    description: 'Code listens for hashchange or popstate events for client-side routing',
    category: 'js',
    severity: 'required',
    tags: ['routing', 'spa'],
  },
  {
    id: 'contains-pushstate-or-hashbang',
    description: 'Code uses pushState or hash-based navigation for routing',
    category: 'js',
    severity: 'required',
    tags: ['routing', 'spa'],
  },

  // Virtual scrolling
  {
    id: 'contains-virtual-scroll-pattern',
    description: 'Code implements a virtual scrolling pattern for large lists',
    category: 'js',
    severity: 'required',
    tags: ['performance', 'patterns'],
  },

  // Lifecycle hooks (vanilla)
  {
    id: 'contains-mount-unmount-hooks',
    description: 'Code implements mount/unmount lifecycle hooks or callbacks',
    category: 'js',
    severity: 'required',
    tags: ['patterns', 'lifecycle'],
  },
];


// ── React Rules ──────────────────────────────────────────────────────────────

const reactRules: ValidationRule[] = [
  {
    id: 'react-uses-jsx',
    description: 'Components return JSX',
    category: 'react',
    severity: 'required',
    tags: ['fundamentals'],
  },
  {
    id: 'react-uses-hooks',
    description: 'Uses React hooks (useState, useEffect, etc.)',
    category: 'react',
    severity: 'required',
    tags: ['fundamentals', 'modern'],
  },
  {
    id: 'react-functional-components',
    description: 'Uses functional components (no class components)',
    category: 'react',
    severity: 'required',
    tags: ['modern'],
  },
  {
    id: 'react-uses-props',
    description: 'Components accept and use props',
    category: 'react',
    severity: 'required',
    tags: ['fundamentals'],
  },
  {
    id: 'react-uses-key-prop',
    description: 'Lists rendered with .map() include a key prop',
    category: 'react',
    severity: 'required',
    tags: ['performance', 'fundamentals'],
  },
  {
    id: 'react-uses-conditional-rendering',
    description: 'Demonstrates conditional rendering (ternary, &&, or early return)',
    category: 'react',
    severity: 'required',
    tags: ['patterns'],
  },
  {
    id: 'react-uses-controlled-inputs',
    description: 'Form inputs are controlled (value + onChange)',
    category: 'react',
    severity: 'required',
    tags: ['forms'],
  },
  {
    id: 'react-no-direct-dom',
    description: 'Does not use direct DOM manipulation (document.querySelector, etc.)',
    category: 'react',
    severity: 'recommended',
    tags: ['best-practices'],
  },
  {
    id: 'react-uses-custom-hook',
    description: 'Defines at least one custom hook (useXxx)',
    category: 'react',
    severity: 'recommended',
    tags: ['patterns', 'advanced'],
  },

  // ── Quest objective contains-* rules (React) ──────────────────────────────

  // Component fundamentals
  {
    id: 'contains-react-functional-component',
    description: 'Code defines a React functional component',
    category: 'react',
    severity: 'required',
    tags: ['fundamentals', 'components'],
  },
  {
    id: 'contains-jsx-expression',
    description: 'Component uses JSX expressions with curly braces',
    category: 'react',
    severity: 'required',
    tags: ['fundamentals', 'jsx'],
  },
  {
    id: 'contains-props-usage',
    description: 'Component accesses and renders props',
    category: 'react',
    severity: 'required',
    tags: ['fundamentals', 'components'],
  },
  {
    id: 'contains-min-3-jsx-component-tags',
    description: 'Code renders at least 3 custom JSX component tags',
    category: 'react',
    severity: 'required',
    tags: ['components', 'composition'],
  },

  // State hooks
  {
    id: 'contains-usestate-hook',
    description: 'Code uses the useState hook',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'state'],
  },
  {
    id: 'contains-setstate-call',
    description: 'Code calls a setState updater function from useState',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'state'],
  },
  {
    id: 'contains-functional-setstate',
    description: 'setState is called with a functional updater (prev => ...)',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'state', 'best-practices'],
  },
  {
    id: 'contains-usereducer-hook',
    description: 'Code uses the useReducer hook for complex state',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'state'],
  },
  {
    id: 'contains-min-5-action-types',
    description: 'Reducer handles at least 5 distinct action types',
    category: 'react',
    severity: 'required',
    tags: ['state', 'patterns'],
  },

  // Effect hooks
  {
    id: 'contains-useeffect-hook',
    description: 'Code uses the useEffect hook',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'effects'],
  },
  {
    id: 'contains-useeffect-dependency-array',
    description: 'useEffect has a dependency array',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'effects'],
  },
  {
    id: 'contains-useeffect-cleanup-return',
    description: 'useEffect returns a cleanup function',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'effects', 'best-practices'],
  },
  {
    id: 'contains-settimeout-in-useeffect',
    description: 'useEffect contains a setTimeout with proper cleanup',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'effects'],
  },

  // Performance hooks
  {
    id: 'contains-usememo-hook',
    description: 'Code uses the useMemo hook for memoized values',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'performance'],
  },
  {
    id: 'contains-usecallback-hook',
    description: 'Code uses the useCallback hook for memoized callbacks',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'performance'],
  },
  {
    id: 'contains-react-memo',
    description: 'Component is wrapped with React.memo for render optimization',
    category: 'react',
    severity: 'required',
    tags: ['performance', 'optimization'],
  },

  // Context
  {
    id: 'contains-createcontext',
    description: 'Code uses React.createContext()',
    category: 'react',
    severity: 'required',
    tags: ['context', 'state'],
  },
  {
    id: 'contains-context-provider',
    description: 'Code renders a Context.Provider component',
    category: 'react',
    severity: 'required',
    tags: ['context', 'state'],
  },
  {
    id: 'contains-usecontext-hook',
    description: 'Code uses the useContext hook to consume context',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'context'],
  },

  // Custom hooks
  {
    id: 'contains-custom-hook-named-usefetch',
    description: 'Code defines a custom useFetch hook',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'custom-hooks'],
  },
  {
    id: 'contains-custom-hook-named-uselocalstorage',
    description: 'Code defines a custom useLocalStorage hook',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'custom-hooks'],
  },
  {
    id: 'contains-custom-hook-named-usedebounce',
    description: 'Code defines a custom useDebounce hook',
    category: 'react',
    severity: 'required',
    tags: ['hooks', 'custom-hooks'],
  },

  // Forms
  {
    id: 'contains-controlled-input-pattern',
    description: 'Code implements a controlled input pattern (value + onChange)',
    category: 'react',
    severity: 'required',
    tags: ['forms', 'patterns'],
  },

  // Data states
  {
    id: 'contains-loading-error-data-state',
    description: 'Component handles loading, error, and data states',
    category: 'react',
    severity: 'required',
    tags: ['async', 'ux'],
  },

  // Testing
  {
    id: 'contains-render-from-rtl',
    description: 'Test uses render() from @testing-library/react',
    category: 'react',
    severity: 'required',
    tags: ['testing'],
  },
  {
    id: 'contains-renderhook-from-rtl',
    description: 'Test uses renderHook() from @testing-library/react',
    category: 'react',
    severity: 'required',
    tags: ['testing', 'hooks'],
  },
  {
    id: 'contains-userevent-import',
    description: 'Test imports userEvent from @testing-library/user-event',
    category: 'react',
    severity: 'required',
    tags: ['testing'],
  },
  {
    id: 'contains-userevent-type-or-click',
    description: 'Test uses userEvent.type() or userEvent.click() for interaction',
    category: 'react',
    severity: 'required',
    tags: ['testing', 'interaction'],
  },
  {
    id: 'contains-expect-assertion',
    description: 'Test includes at least one expect() assertion',
    category: 'react',
    severity: 'required',
    tags: ['testing'],
  },
  {
    id: 'contains-jest-mock-or-msw',
    description: 'Test uses jest.mock() or MSW for mocking dependencies',
    category: 'react',
    severity: 'required',
    tags: ['testing', 'mocking'],
  },

  // React Query / TanStack Query
  {
    id: 'contains-queryclient-instantiation',
    description: 'Code creates a new QueryClient instance',
    category: 'react',
    severity: 'required',
    tags: ['data-fetching', 'react-query'],
  },
  {
    id: 'contains-queryclientprovider',
    description: 'Code renders a QueryClientProvider',
    category: 'react',
    severity: 'required',
    tags: ['data-fetching', 'react-query'],
  },
  {
    id: 'contains-usequery-hook',
    description: 'Code uses the useQuery hook from TanStack Query',
    category: 'react',
    severity: 'required',
    tags: ['data-fetching', 'react-query'],
  },
  {
    id: 'contains-usemutation-hook',
    description: 'Code uses the useMutation hook from TanStack Query',
    category: 'react',
    severity: 'required',
    tags: ['data-fetching', 'react-query'],
  },
  {
    id: 'contains-useinfinitequery-hook',
    description: 'Code uses the useInfiniteQuery hook for paginated data',
    category: 'react',
    severity: 'required',
    tags: ['data-fetching', 'react-query'],
  },
  {
    id: 'contains-oncancelmutate-or-optimistic',
    description: 'Mutation uses onMutate/onCancel for optimistic updates',
    category: 'react',
    severity: 'required',
    tags: ['data-fetching', 'patterns'],
  },

  // Framer Motion
  {
    id: 'contains-framer-motion-import',
    description: 'Code imports from framer-motion',
    category: 'react',
    severity: 'required',
    tags: ['animation'],
  },
  {
    id: 'contains-motion-component',
    description: 'Code uses a motion.* component from framer-motion',
    category: 'react',
    severity: 'required',
    tags: ['animation'],
  },

  // Next.js
  {
    id: 'contains-nextjs-app-dir',
    description: 'Project uses the Next.js App Router directory structure',
    category: 'react',
    severity: 'required',
    tags: ['nextjs', 'architecture'],
  },
  {
    id: 'contains-use-client-directive',
    description: 'File includes a "use client" directive',
    category: 'react',
    severity: 'required',
    tags: ['nextjs', 'rsc'],
  },
  {
    id: 'contains-use-server-directive',
    description: 'File includes a "use server" directive for server actions',
    category: 'react',
    severity: 'required',
    tags: ['nextjs', 'rsc'],
  },
  {
    id: 'contains-min-5-server-components',
    description: 'Project contains at least 5 server components (no "use client")',
    category: 'react',
    severity: 'required',
    tags: ['nextjs', 'rsc'],
  },
  {
    id: 'contains-nextjs-middleware',
    description: 'Project includes a Next.js middleware file',
    category: 'react',
    severity: 'required',
    tags: ['nextjs', 'middleware'],
  },
  {
    id: 'contains-nextauth-config',
    description: 'Project includes NextAuth.js configuration',
    category: 'react',
    severity: 'required',
    tags: ['nextjs', 'auth'],
  },
  {
    id: 'contains-next-themes-provider',
    description: 'Code uses next-themes ThemeProvider for dark mode',
    category: 'react',
    severity: 'required',
    tags: ['nextjs', 'theming'],
  },

  // Tailwind & config
  {
    id: 'contains-tailwind-config',
    description: 'Project includes a Tailwind CSS configuration file',
    category: 'react',
    severity: 'required',
    tags: ['styling', 'config'],
  },
  {
    id: 'contains-typescript-config',
    description: 'Project includes a TypeScript configuration (tsconfig.json)',
    category: 'react',
    severity: 'required',
    tags: ['typescript', 'config'],
  },
];


// ── Universal Rules ──────────────────────────────────────────────────────────

const universalRules: ValidationRule[] = [
  {
    id: 'has-readme',
    description: 'Repository includes a README.md file',
    category: 'universal',
    severity: 'recommended',
    tags: ['documentation'],
  },
  {
    id: 'no-console-log',
    description: 'No console.log statements in production code',
    category: 'universal',
    severity: 'recommended',
    tags: ['quality', 'cleanup'],
  },
  {
    id: 'consistent-indentation',
    description: 'Code uses consistent indentation (2 or 4 spaces)',
    category: 'universal',
    severity: 'recommended',
    tags: ['formatting', 'quality'],
  },
];


// ── Build Registry ───────────────────────────────────────────────────────────

function buildRegistry(...ruleSets: ValidationRule[][]): ValidationRuleRegistry {
  const registry: ValidationRuleRegistry = {};
  for (const ruleSet of ruleSets) {
    for (const rule of ruleSet) {
      if (registry[rule.id]) {
        console.warn(`[ValidationRules] Duplicate rule ID: "${rule.id}". Overwriting.`);
      }
      registry[rule.id] = rule;
    }
  }
  return registry;
}

/** The complete validation rule registry */
export const validationRules: ValidationRuleRegistry = buildRegistry(
  htmlRules,
  cssRules,
  jsRules,
  reactRules,
  universalRules
);


// ── Lookup Helpers ───────────────────────────────────────────────────────────

/** Get a single rule by ID. Returns undefined if not found. */
export function getRuleById(ruleId: string): ValidationRule | undefined {
  return validationRules[ruleId];
}

/** Get all rules for a given category */
export function getRulesByCategory(category: ValidationRule['category']): ValidationRule[] {
  return Object.values(validationRules).filter(r => r.category === category);
}

/** Get all rules matching a tag */
export function getRulesByTag(tag: string): ValidationRule[] {
  return Object.values(validationRules).filter(r => r.tags?.includes(tag));
}

/** Get all required rules (failure blocks completion) */
export function getRequiredRules(): ValidationRule[] {
  return Object.values(validationRules).filter(r => r.severity === 'required');
}

/** Validate that a list of rule IDs all exist in the registry. Returns missing IDs. */
export function validateRuleIds(ruleIds: string[]): string[] {
  return ruleIds.filter(id => !validationRules[id]);
}

export default validationRules;
