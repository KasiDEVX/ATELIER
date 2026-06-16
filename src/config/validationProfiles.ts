// ─────────────────────────────────────────────────────────────────────────────
// Atelier Quest Validation — Reusable Validation Profiles
// ─────────────────────────────────────────────────────────────────────────────
// Central registry of validation profiles mapped to common challenge types.
// Quests reference these profiles by ID to load their validation rules centrally.
// ─────────────────────────────────────────────────────────────────────────────

import type { ValidationProfile, ValidationProfileId } from '../types/validation';

export const validationProfiles: Record<ValidationProfileId, ValidationProfile> = {
  // ── HTML Profiles ─────────────────────────────────────────────────────────
  htmlDocumentChallenge: {
    id: 'htmlDocumentChallenge',
    description: 'HTML Boilerplate and fundamentals challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['html-valid-doctype', 'html-has-html-head-body', 'html-head-and-body-order'],
      },
      {
        type: 'rule-based',
        rules: ['contains-title-tag', 'contains-meta-tag'],
      },
      {
        type: 'rule-based',
        rules: ['contains-heading-tag', 'contains-p-tag', 'contains-img-with-alt'],
      },
    ],
  },
  navigationChallenge: {
    id: 'navigationChallenge',
    description: 'Navigation / links challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-nav-tag', 'html-nav-contains-links'],
      },
      {
        type: 'rule-based',
        rules: ['contains-hash-href-anchor'],
      },
      {
        type: 'rule-based',
        rules: ['contains-noopener-noreferrer'],
      },
    ],
  },
  tableChallenge: {
    id: 'tableChallenge',
    description: 'Accessible table challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-thead-tag', 'contains-tbody-tag', 'contains-tfoot-tag'],
      },
      {
        type: 'rule-based',
        rules: ['contains-th-scope-col', 'contains-th-scope-row'],
      },
      {
        type: 'rule-based',
        rules: ['contains-colspan-attr', 'contains-rowspan-attr'],
      },
    ],
  },
  formChallenge: {
    id: 'formChallenge',
    description: 'Accessible form challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-form-tag'],
      },
      {
        type: 'rule-based',
        rules: ['contains-label-tag'],
      },
      {
        type: 'manual',
      },
      {
        type: 'rule-based',
        rules: ['contains-fieldset', 'html-fieldset-contains-legend'],
      },
    ],
  },
  semanticPageChallenge: {
    id: 'semanticPageChallenge',
    description: 'Semantic HTML landmark architecture challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: [
          'contains-header-tag',
          'contains-main-tag',
          'contains-footer-tag',
          'contains-article-tag',
          'contains-section-tag',
          'contains-aside-tag',
        ],
      },
      {
        type: 'manual',
      },
      {
        type: 'rule-based',
        rules: ['contains-time-tag', 'contains-datetime-attr'],
      },
      {
        type: 'rule-based',
        rules: ['contains-figure-tag', 'contains-figcaption-tag'],
      },
    ],
  },
  mediaEmbedChallenge: {
    id: 'mediaEmbedChallenge',
    description: 'Multimedia picture, video, and audio challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: [
          'contains-picture-tag',
          'contains-min-3-source-tags',
          'contains-webp-source',
          'html-picture-contains-source',
        ],
      },
      {
        type: 'rule-based',
        rules: [
          'contains-video-tag',
          'contains-poster-attr',
          'contains-track-tag',
          'html-video-contains-track',
        ],
      },
      {
        type: 'rule-based',
        rules: ['contains-audio-tag', 'contains-controls-attr'],
      },
    ],
  },
  ariaChallenge: {
    id: 'ariaChallenge',
    description: 'Accessible ARIA labels and landmarks challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-skip-link'],
      },
      {
        type: 'rule-based',
        rules: ['contains-aria-role', 'contains-aria-label'],
      },
      {
        type: 'manual',
      },
      {
        type: 'rule-based',
        rules: ['contains-aria-live'],
      },
    ],
  },
  seoMetaChallenge: {
    id: 'seoMetaChallenge',
    description: 'Search Engine Optimization and Metadata challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: [
          'contains-meta-description',
          'contains-meta-viewport',
          'contains-meta-charset',
          'contains-meta-robots',
        ],
      },
      {
        type: 'rule-based',
        rules: ['contains-og-meta-tags', 'contains-twitter-meta-tags'],
      },
      {
        type: 'rule-based',
        rules: ['contains-json-ld-script'],
      },
      {
        type: 'rule-based',
        rules: ['contains-canonical-link', 'contains-sitemap-link'],
      },
    ],
  },
  nativeInteractiveChallenge: {
    id: 'nativeInteractiveChallenge',
    description: 'HTML5 native details, summary, and dialog challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: [
          'contains-details-tag',
          'contains-summary-tag',
          'html-details-count-2',
          'html-summary-count-2',
          'html-text-length-100',
          'html-details-contains-summary',
          'html-minimum-unique-words',
        ],
      },
      {
        type: 'rule-based',
        rules: ['contains-dialog-tag', 'contains-button-tag'],
      },
      {
        type: 'rule-based',
        rules: ['contains-popover-attr', 'contains-popovertarget-attr'],
      },
    ],
  },
  accordionChallenge: {
    id: 'accordionChallenge',
    description: 'Accordion / disclosure widget challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: [
          'html-details-count-2',
          'html-summary-count-2',
          'html-text-length-100',
          'html-details-contains-summary',
          'html-minimum-unique-words',
        ],
      },
    ],
  },

  // ── CSS Profiles ──────────────────────────────────────────────────────────
  cssTokensChallenge: {
    id: 'cssTokensChallenge',
    description: 'Basic CSS Custom Properties and variables challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-root-selector', 'contains-css-custom-properties'],
      },
      {
        type: 'rule-based',
        rules: ['contains-hsl-color', 'contains-oklch-color'],
      },
      {
        type: 'rule-based',
        rules: ['contains-color-scheme-property', 'contains-prefers-color-scheme-media'],
      },
    ],
  },
  cssCardChallenge: {
    id: 'cssCardChallenge',
    description: 'CSS Box Model and Component layout challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-box-sizing-border-box'],
      },
      {
        type: 'rule-based',
        rules: ['contains-margin-property', 'contains-padding-property'],
      },
      {
        type: 'rule-based',
        rules: ['contains-border-property', 'contains-padding-property', 'contains-margin-property'],
      },
    ],
  },
  flexboxLayoutChallenge: {
    id: 'flexboxLayoutChallenge',
    description: 'One-dimensional Flexbox layout challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-display-flex', 'contains-gap-property'],
      },
      {
        type: 'rule-based',
        rules: ['contains-flex-wrap'],
      },
      {
        type: 'rule-based',
        rules: ['contains-align-items-center', 'contains-justify-content-center'],
      },
    ],
  },
  cssGridChallenge: {
    id: 'cssGridChallenge',
    description: 'Two-dimensional Grid layout challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-display-grid', 'contains-grid-template-areas'],
      },
      {
        type: 'rule-based',
        rules: ['contains-minmax-function', 'contains-repeat-function', 'contains-auto-fill-or-fit'],
      },
      {
        type: 'rule-based',
        rules: ['contains-subgrid'],
      },
      {
        type: 'rule-based',
        rules: ['contains-grid-row-span'],
      },
    ],
  },
  typographyChallenge: {
    id: 'typographyChallenge',
    description: 'Web typography and fluid sizing challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-font-face-rule'],
      },
      {
        type: 'rule-based',
        rules: ['contains-font-variation-settings'],
      },
      {
        type: 'rule-based',
        rules: ['contains-line-height-property', 'contains-letter-spacing-property'],
      },
      {
        type: 'rule-based',
        rules: ['contains-ch-unit'],
      },
    ],
  },
  cssAnimationChallenge: {
    id: 'cssAnimationChallenge',
    description: 'Compositor-friendly CSS animations and transitions challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-keyframes-rule', 'contains-animation-timing-function', 'contains-animation-delay'],
      },
      {
        type: 'rule-based',
        rules: ['contains-transition-property', 'contains-hover-selector'],
      },
      {
        type: 'rule-based',
        rules: ['contains-prefers-reduced-motion-media'],
      },
      {
        type: 'rule-based',
        rules: ['contains-transform-animation', 'contains-opacity-animation'],
      },
    ],
  },
  responsiveLayoutChallenge: {
    id: 'responsiveLayoutChallenge',
    description: 'Responsive container queries and clamp challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-clamp-function', 'contains-gap-property'],
      },
      {
        type: 'rule-based',
        rules: ['contains-container-query', 'contains-container-type'],
      },
      {
        type: 'rule-based',
        rules: ['contains-has-selector'],
      },
    ],
  },
  cssAdvancedTokensChallenge: {
    id: 'cssAdvancedTokensChallenge',
    description: 'Advanced CSS properties and scoped theme custom properties challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-css-custom-properties', 'contains-root-selector'],
      },
      {
        type: 'rule-based',
        rules: ['contains-property-rule', 'contains-inherits-descriptor', 'contains-initial-value-descriptor'],
      },
      {
        type: 'rule-based',
        rules: ['contains-scoped-css-custom-properties'],
      },
    ],
  },
  scrollDrivenChallenge: {
    id: 'scrollDrivenChallenge',
    description: 'Native CSS Scroll-driven animations challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-animation-timeline-scroll'],
      },
      {
        type: 'rule-based',
        rules: ['contains-view-timeline', 'contains-animation-range'],
      },
      {
        type: 'rule-based',
        rules: ['contains-position-sticky', 'contains-animation-timeline-scroll'],
      },
    ],
  },

  // ── JavaScript Profiles ───────────────────────────────────────────────────
  jsVariablesChallenge: {
    id: 'jsVariablesChallenge',
    description: 'JS variable hoisting and scope challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-var-declaration', 'contains-let-declaration'],
      },
      {
        type: 'rule-based',
        rules: ['contains-let-declaration', 'contains-const-declaration'],
      },
      {
        type: 'rule-based',
        rules: ['contains-block-scope', 'contains-min-5-let-or-const'],
      },
    ],
  },
  domManipulationChallenge: {
    id: 'domManipulationChallenge',
    description: 'Vanilla DOM queries, updates and events challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-queryselector', 'contains-queryselectorall'],
      },
      {
        type: 'rule-based',
        rules: ['contains-textcontent', 'contains-innerhtml'],
      },
      {
        type: 'rule-based',
        rules: ['contains-dataset'],
      },
      {
        type: 'rule-based',
        rules: ['contains-addeventlistener-click', 'contains-classlist-toggle'],
      },
    ],
  },
  arrayMethodsChallenge: {
    id: 'arrayMethodsChallenge',
    description: 'ES6 Array iteration and mapping challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-array-map', 'contains-array-filter'],
      },
      {
        type: 'rule-based',
        rules: ['contains-array-reduce'],
      },
      {
        type: 'rule-based',
        rules: ['contains-array-flatmap'],
      },
    ],
  },
  asyncFetchChallenge: {
    id: 'asyncFetchChallenge',
    description: 'Fetch API, async/await, and Promise.all challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-fetch-call'],
      },
      {
        type: 'rule-based',
        rules: ['contains-async-function', 'contains-await-keyword', 'contains-try-catch'],
      },
      {
        type: 'rule-based',
        rules: ['contains-promise-all'],
      },
    ],
  },
  closureChallenge: {
    id: 'closureChallenge',
    description: 'JS functional closure, IIFE, and memoization challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-function-returning-object'],
      },
      {
        type: 'rule-based',
        rules: ['contains-closure-pattern'],
      },
      {
        type: 'rule-based',
        rules: ['contains-memoize-function'],
      },
      {
        type: 'rule-based',
        rules: ['contains-iife-pattern'],
      },
    ],
  },
  eventDelegationChallenge: {
    id: 'eventDelegationChallenge',
    description: 'DOM Event delegation and propagation control challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-addeventlistener-on-parent'],
      },
      {
        type: 'rule-based',
        rules: ['contains-event-target-check', 'contains-closest-method'],
      },
      {
        type: 'rule-based',
        rules: ['contains-stoppropagation', 'contains-preventdefault'],
      },
    ],
  },
  esModuleChallenge: {
    id: 'esModuleChallenge',
    description: 'JavaScript ES Module imports and exports challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-export-keyword', 'contains-import-keyword'],
      },
      {
        type: 'rule-based',
        rules: ['contains-export-from'],
      },
      {
        type: 'rule-based',
        rules: ['contains-dynamic-import'],
      },
    ],
  },
  jsPerformanceChallenge: {
    id: 'jsPerformanceChallenge',
    description: 'Debounce, throttle, virtual scroll and performance API challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-debounce-function'],
      },
      {
        type: 'rule-based',
        rules: ['contains-throttle-function'],
      },
      {
        type: 'rule-based',
        rules: ['contains-virtual-scroll-pattern'],
      },
      {
        type: 'rule-based',
        rules: ['contains-performance-mark', 'contains-performance-measure'],
      },
    ],
  },
  localStorageChallenge: {
    id: 'localStorageChallenge',
    description: 'Web storage API, JSON serialization, and observers challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-localstorage-setitem', 'contains-localstorage-getitem'],
      },
      {
        type: 'rule-based',
        rules: ['contains-json-stringify', 'contains-json-parse'],
      },
      {
        type: 'rule-based',
        rules: ['contains-intersection-observer'],
      },
    ],
  },

  // ── React Profiles ────────────────────────────────────────────────────────
  reactComponentChallenge: {
    id: 'reactComponentChallenge',
    description: 'React functional component structure and props challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-react-functional-component'],
      },
      {
        type: 'rule-based',
        rules: ['contains-props-usage'],
      },
      {
        type: 'rule-based',
        rules: ['contains-jsx-expression', 'contains-min-3-jsx-component-tags'],
      },
    ],
  },
  reactFormChallenge: {
    id: 'reactFormChallenge',
    description: 'React state hook and controlled input form challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-usestate-hook', 'contains-setstate-call'],
      },
      {
        type: 'rule-based',
        rules: ['contains-controlled-input-pattern'],
      },
      {
        type: 'rule-based',
        rules: ['contains-functional-setstate'],
      },
    ],
  },
  reactEffectChallenge: {
    id: 'reactEffectChallenge',
    description: 'React effect hook synchronization and custom hooks challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-useeffect-hook', 'contains-useeffect-dependency-array'],
      },
      {
        type: 'rule-based',
        rules: ['contains-useeffect-cleanup-return'],
      },
      {
        type: 'rule-based',
        rules: ['contains-custom-hook-named-usefetch', 'contains-loading-error-data-state'],
      },
    ],
  },
  reactContextChallenge: {
    id: 'reactContextChallenge',
    description: 'React Context API and value memoization challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-createcontext', 'contains-context-provider'],
      },
      {
        type: 'rule-based',
        rules: ['contains-createcontext', 'contains-usecontext-hook'],
      },
      {
        type: 'rule-based',
        rules: ['contains-usememo-hook'],
      },
    ],
  },
  reactPerformanceChallenge: {
    id: 'reactPerformanceChallenge',
    description: 'React component render optimizations and memo hooks challenge',
    objectives: [
      {
        type: 'manual',
      },
      {
        type: 'rule-based',
        rules: ['contains-react-memo'],
      },
      {
        type: 'rule-based',
        rules: ['contains-usecallback-hook', 'contains-usememo-hook'],
      },
    ],
  },
  reactStateManagementChallenge: {
    id: 'reactStateManagementChallenge',
    description: 'React reducer state hook and complex action dispatch challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-usereducer-hook'],
      },
      {
        type: 'rule-based',
        rules: ['contains-min-5-action-types'],
      },
      {
        type: 'rule-based',
        rules: ['contains-createcontext', 'contains-usereducer-hook', 'contains-context-provider'],
      },
    ],
  },
  reactQueryChallenge: {
    id: 'reactQueryChallenge',
    description: 'React Query server state hooks, cache, and mutations challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-queryclient-instantiation', 'contains-queryclientprovider'],
      },
      {
        type: 'rule-based',
        rules: ['contains-usequery-hook'],
      },
      {
        type: 'rule-based',
        rules: ['contains-usemutation-hook', 'contains-oncancelmutate-or-optimistic'],
      },
      {
        type: 'rule-based',
        rules: ['contains-useinfinitequery-hook'],
      },
    ],
  },
  reactTestChallenge: {
    id: 'reactTestChallenge',
    description: 'React Testing Library component and hook testing challenge',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-render-from-rtl', 'contains-expect-assertion'],
      },
      {
        type: 'rule-based',
        rules: ['contains-userevent-import', 'contains-userevent-type-or-click'],
      },
      {
        type: 'rule-based',
        rules: ['contains-jest-mock-or-msw', 'contains-loading-error-data-state'],
      },
      {
        type: 'rule-based',
        rules: ['contains-renderhook-from-rtl'],
      },
    ],
  },

  htmlBossChallenge: {
    id: 'htmlBossChallenge',
    description: 'The ultimate HTML trial: 6-section landing page with semantic elements, W3C compliance, accessibility, forms, media, JSON-LD, Open Graph, and keyboard focus.',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-header-tag', 'contains-main-tag', 'contains-footer-tag', 'contains-min-6-section-or-article-tags'],
      },
      {
        type: 'manual',
      },
      {
        type: 'manual',
      },
      {
        type: 'rule-based',
        rules: ['contains-picture-tag', 'contains-video-tag', 'contains-form-tag', 'contains-label-tag'],
      },
      {
        type: 'rule-based',
        rules: ['contains-json-ld-script', 'contains-og-meta-tags'],
      },
      {
        type: 'rule-based',
        rules: ['contains-skip-link', 'contains-focus-visible-style'],
      },
    ],
  },
  cssBossChallenge: {
    id: 'cssBossChallenge',
    description: 'The ultimate CSS trial: Complete token system, dashboard layout with CSS grid/container queries, light/dark themes, scroll-driven animations with reduced motion, and no CLS.',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-root-selector', 'contains-css-custom-properties'],
      },
      {
        type: 'manual',
      },
      {
        type: 'rule-based',
        rules: ['contains-display-grid', 'contains-container-query'],
      },
      {
        type: 'rule-based',
        rules: ['contains-prefers-color-scheme-media', 'contains-color-scheme-property'],
      },
      {
        type: 'rule-based',
        rules: ['contains-keyframes-rule', 'contains-animation-timeline-scroll', 'contains-prefers-reduced-motion-media'],
      },
      {
        type: 'manual',
      },
    ],
  },
  jsBossChallenge: {
    id: 'jsBossChallenge',
    description: 'The ultimate JavaScript trial: Client-side routing, reactive state store with observer pattern, API integration with load/error states, component factory with lifecycle hooks, and offline support with localStorage caching.',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-hashchange-or-popstate', 'contains-pushstate-or-hashbang'],
      },
      {
        type: 'rule-based',
        rules: ['contains-subscribe-pattern', 'contains-notify-or-dispatch'],
      },
      {
        type: 'rule-based',
        rules: ['contains-fetch-call', 'contains-loading-state-handling', 'contains-error-state-handling'],
      },
      {
        type: 'rule-based',
        rules: ['contains-component-factory', 'contains-mount-unmount-hooks'],
      },
      {
        type: 'rule-based',
        rules: ['contains-localstorage-setitem', 'contains-localstorage-getitem'],
      },
      {
        type: 'manual',
      },
    ],
  },
  reactBossChallenge: {
    id: 'reactBossChallenge',
    description: 'The ultimate React trial: Next.js App Router app, NextAuth.js integration, Server Components/Client Components, Server Actions for mutations, TanStack Query optimistic updates, next-themes, Framer Motion page transitions, and RTL test suite.',
    objectives: [
      {
        type: 'rule-based',
        rules: ['contains-nextjs-app-dir', 'contains-typescript-config', 'contains-tailwind-config'],
      },
      {
        type: 'rule-based',
        rules: ['contains-nextauth-config', 'contains-nextjs-middleware'],
      },
      {
        type: 'rule-based',
        rules: ['contains-use-client-directive', 'contains-min-5-server-components'],
      },
      {
        type: 'rule-based',
        rules: ['contains-use-server-directive'],
      },
      {
        type: 'rule-based',
        rules: ['contains-queryclientprovider', 'contains-usemutation-hook', 'contains-oncancelmutate-or-optimistic'],
      },
      {
        type: 'rule-based',
        rules: ['contains-next-themes-provider'],
      },
      {
        type: 'rule-based',
        rules: ['contains-framer-motion-import', 'contains-motion-component'],
      },
      {
        type: 'rule-based',
        rules: ['contains-render-from-rtl', 'contains-userevent-import'],
      },
      {
        type: 'manual',
      },
    ],
  },
};

/**
 * Get a validation profile by its ID.
 */
export function getProfileById(id: ValidationProfileId): ValidationProfile | undefined {
  return validationProfiles[id];
}
