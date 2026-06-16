# Quest Classification Report
> Source: `learningPath.ts` — 37 quests across HTML, CSS, JavaScript, React

---

## Classification Summary

| Category | Quest Count | Quests |
|---|---|---|
| Navigation | 1 | html-02 |
| Lists | 1 | js-06 |
| Tables | 1 | html-03 |
| Forms | 2 | html-04, react-02 (partial) |
| Media | 2 | html-06, faq-workshop |
| Semantic HTML | 2 | html-01, html-05 |
| Flexbox | 1 | css-03 |
| Grid | 1 | css-04 |
| Responsive Layout | 1 | css-07 |
| CSS Variables / Design Tokens | 2 | css-01, css-08 |
| Components | 6 | css-02, css-05, css-06, css-09, js-07, react-01 |
| Accessibility | 2 | html-07, html-09 |
| Projects | 10 | js-01–js-09, react-02–react-09 |
| Bosses | 4 | html-boss, css-boss, js-boss, react-boss |

---

## Category Detail

---

### 1 · Navigation

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `html-02` | The Navigator's Map | `navigationChallenge` ✅ |

**Validation requirements across objectives:**
- Contains `<nav>` with ≥5 `<a>` tags
- Contains an in-page anchor (`href="#..."`) and a matching `id`
- External links use `rel="noopener noreferrer"`

**Shared profile opportunity:** `navigationChallenge` already assigned. Profile should own rules:
`has-nav-landmark`, `has-min-5-links`, `has-fragment-anchor`, `has-external-link-rel-security`

---

### 2 · Lists

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `js-06` | The Event Delegation Dojo | *(none)* |

**Validation requirements:**
- Single `addEventListener` on a parent `<ul>` or list container
- Uses `event.target.closest()` to identify the clicked child
- Demonstrates `stopPropagation` and `preventDefault` separately

**Shared profile opportunity:** `eventDelegationChallenge`
This pattern also recurs inside `js-boss-o3` and `react-07`. Extract a reusable profile.

---

### 3 · Tables

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `html-03` | The Table of Elements | `tableChallenge` ✅ |

**Validation requirements across objectives:**
- Contains `<thead>`, `<tbody>`, `<tfoot>`
- `<th>` elements carry `scope="col"` or `scope="row"`
- At least one `colspan` and one `rowspan`

**Shared profile opportunity:** `tableChallenge` already assigned. Profile should own rules:
`has-thead-tbody-tfoot`, `has-th-scope`, `has-colspan`, `has-rowspan`

---

### 4 · Forms

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `html-04` | The Form Wizard | `formChallenge` ✅ |
| `react-02` | State of the Art *(controlled inputs objective)* | *(none)* |

**Shared rules between both quests:**
- Presence of `<input>`, `<label>`, `for`/`id` pairing
- Validation attributes: `required`, `minlength`, `pattern`
- `<fieldset>` + `<legend>` grouping

**React-02** does not use `formChallenge` but its controlled-input objective (`react-02-o2`) validates many of the same structural patterns at the React layer. Consider a separate `reactFormChallenge` for React-aware form validation (controlled value/onChange pair, no uncontrolled `defaultValue`).

**Shared profile opportunity:**
- `formChallenge` — HTML forms (html-04)
- `reactFormChallenge` — Controlled inputs (react-02)

---

### 5 · Media

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `html-06` | The Media Vault | *(none)* |
| `faq-workshop` | FAQ Accordion Workshop | `accordionChallenge` ✅ |

**html-06 validation requirements:**
- `<picture>` with ≥3 `<source>` tags, at least one with `type="image/webp"`
- `<video>` with `controls`, `poster`, and `<track kind="captions">`
- `<audio>` with `controls` and fallback text

`faq-workshop` is categorised under **Media** only because it was created as a standalone drill for the `<details>`/`<summary>` interactive widget from `html-09`. Its `accordionChallenge` profile is fine as-is.

**Shared profile opportunity:** `mediaEmbedChallenge` for html-06 (and html-boss-o4 which repeats exactly the same picture + video + form combination).

---

### 6 · Semantic HTML

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `html-01` | The First Page | *(none, uses inline rules)* |
| `html-05` | Semantic Architect | *(none, uses inline rules)* |

**Shared rules between both quests:**

| Rule | html-01 | html-05 |
|---|---|---|
| `contains-doctype` | ✅ | implied |
| `contains-html-tag` | ✅ | ✅ |
| `contains-head-tag` | ✅ | ✅ |
| `contains-body-tag` | ✅ | ✅ |
| `contains-heading-tag` | ✅ | ✅ |
| `contains-header-tag` | — | ✅ |
| `contains-main-tag` | — | ✅ |
| `contains-footer-tag` | — | ✅ |
| `contains-article-tag` | — | ✅ |
| `contains-section-tag` | — | ✅ |

html-01 is a subset of html-05's structural rules. Both validate the same *class* of artifact (a well-formed semantic HTML document). html-boss-o1 also shares 4 of these rules.

**Shared profile opportunity:**
- `htmlDocumentChallenge` (novice tier) — html-01 core rules
- `semanticPageChallenge` (apprentice tier) — html-05 extended rules
- html-boss-o1 can reference `semanticPageChallenge` with an additional `min-6-sections` rule

---

### 7 · Flexbox

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `css-03` | Flexbox Knight | `pricingCardChallenge` ✅ (misnamed) |

**Validation requirements across objectives:**
- `display: flex` + `align-items` + `gap` (navbar)
- `flex-wrap: wrap` + `flex: 1 1 <basis>` (card row)
- `justify-content: center` + `align-items: center` + `min-height: 100vh` (hero)

**Note:** The existing profile is named `pricingCardChallenge` but the quest builds a navbar, card row, and hero — not a pricing card. Recommend renaming to `flexboxLayoutChallenge`.

**Shared profile opportunity:** `flexboxLayoutChallenge`
Rules: `has-display-flex`, `has-flex-wrap`, `has-gap`, `has-align-items`, `has-justify-content`

---

### 8 · Grid

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `css-04` | Grid Warlord | *(none, uses inline rules)* |

**Validation requirements across objectives:**
- `display: grid` + `grid-template-areas`
- `minmax()` + `repeat()` + `auto-fill`/`auto-fit`
- `grid-template-rows: subgrid`
- `grid-row: span N`

css-boss-o3 reuses `display: grid` + `container-query` and is the only other quest with inline grid rules.

**Shared profile opportunity:** `cssGridChallenge`
Rules: `has-display-grid`, `has-grid-template-areas`, `has-minmax`, `has-repeat`, `has-subgrid`

---

### 9 · Responsive Layout

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `css-07` | The Responsive Ranger | `responsiveLayoutChallenge` ✅ |

**Validation requirements across objectives:**
- `clamp()` on `padding`/`gap`
- `container-type: inline-size` + `@container` query
- `:has()` selector for content-aware layout

**Shared profile opportunity:** `responsiveLayoutChallenge` already assigned. Profile should own:
`has-clamp-function`, `has-container-type`, `has-container-query`, `has-has-selector`

---

### 10 · CSS Variables / Design Tokens

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `css-01` | The Colorsmith | *(none, uses inline rules)* |
| `css-08` | The Custom Property Enchanter | *(none, uses inline rules)* |

**Shared rules between both quests:**

| Rule | css-01 | css-08 |
|---|---|---|
| `contains-root-selector` | ✅ | ✅ |
| `contains-css-custom-properties` | ✅ | ✅ |
| `contains-color-scheme-property` | ✅ | ✅ (via boss) |
| `contains-prefers-color-scheme-media` | ✅ | — |
| `contains-property-rule` | — | ✅ |
| `contains-scoped-css-custom-properties` | — | ✅ |

Both quests build on the same foundation of `:root` + `var()`. css-08 is the advanced version of css-01's token system.

**Shared profile opportunity:**
- `cssTokensChallenge` (novice) — covers css-01 core: `:root`, custom properties, HSL, dark mode media query
- `cssAdvancedTokensChallenge` (expert) — extends with `@property`, `inherits`, `initial-value`, scoped variables

---

### 11 · Components

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `css-02` | The Box Model Gladiator | *(none, uses inline rules)* |
| `css-05` | The Typography Guild | *(none, uses inline rules)* |
| `css-06` | The Animation Alchemist | *(none, uses inline rules)* |
| `css-09` | The Scroll Enchanter | *(none, uses inline rules)* |
| `js-07` | The Module Architect | *(none, uses inline rules)* |
| `react-01` | The First Component | *(none, uses inline rules)* |

These quests are heterogeneous — each builds a distinct type of artifact — but they share one structural pattern: **"build a self-contained, styleable unit"**.

**Rule overlap analysis:**

| Shared Pattern | Quests |
|---|---|
| Card component (padding + border + border-radius) | css-02, css-03, css-04, css-06 |
| Animation / transition | css-06, css-09, react-boss |
| Functional component with props | react-01, react-02, react-03 |
| Module import/export | js-07, react-01 (JSX), react-07 |

**Shared profile opportunities:**
- `cssCardChallenge` — for css-02, css-03 (card row), css-04 (subgrid card): `has-padding`, `has-border`, `has-border-radius`
- `cssAnimationChallenge` — for css-06: `has-keyframes`, `has-transition`, `has-prefers-reduced-motion`
- `scrollDrivenChallenge` — for css-09: `has-animation-timeline-scroll`, `has-view-timeline`, `has-position-sticky`
- `reactComponentChallenge` — for react-01: `has-functional-component`, `has-props`, `has-jsx-expression`
- `esModuleChallenge` — for js-07: `has-export`, `has-import`, `has-dynamic-import`

---

### 12 · Accessibility

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `html-07` | Accessibility Champion | *(none, uses inline rules)* |
| `html-09` | The Interactive Widget Workshop | *(none, uses inline rules)* |

**Shared rules between both quests:**

| Rule | html-07 | html-09 |
|---|---|---|
| `contains-aria-role` | ✅ | — |
| `contains-aria-label` | ✅ | — |
| `contains-aria-live` | ✅ | — |
| `contains-skip-link` | ✅ | — |
| `contains-dialog-tag` | — | ✅ |
| `contains-button-tag` | — | ✅ |
| `contains-details-tag` | — | ✅ |
| `contains-popover-attr` | — | ✅ |

html-07 focuses on ARIA annotation; html-09 focuses on native interactive elements. Both are about making UI accessible, but they validate different artifacts.

**html-boss-o6** also partially overlaps: `contains-skip-link`, `contains-focus-visible-style`.

**Shared profile opportunity:**
- `ariaChallenge` — for html-07: `has-skip-link`, `has-aria-role`, `has-aria-label`, `has-aria-live`, `type: manual` for audit score
- `nativeInteractiveChallenge` — for html-09: `has-details`, `has-summary`, `has-dialog`, `has-popover`

---

### 13 · Projects

These quests produce a complete, multi-concern artifact rather than a focused drill. They typically mix multiple validation patterns and always include at least one `type: manual` objective.

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `js-01` | Variables & Vital Signs | *(none)* |
| `js-02` | The DOM Whisperer | *(none)* |
| `js-03` | The Array Ranger | *(none)* |
| `js-04` | Async Awakening | *(none)* |
| `js-05` | Closure Keep | *(none)* |
| `js-08` | The Performance Paladin | *(none)* |
| `js-09` | Web APIs Arcane Arsenal | *(none)* |
| `react-03` | The Side Effect Mage | *(none)* |
| `react-04` | The Custom Hook Forge | *(none)* |
| `react-05` | The Context Conduit | *(none)* |
| `react-06` | Performance Potion | *(none)* |
| `react-07` | The Reducer Realm | *(none)* |
| `react-08` | The Server Whisperer | *(none)* |
| `react-09` | The Testing Templar | *(none)* |
| `html-08` | SEO Spellbook | *(none)* |

**Repeated rule clusters inside this group:**

| Cluster | Quests |
|---|---|
| `fetch` + `async/await` + `try/catch` | js-04, js-09, react-03, react-04, react-08, js-boss |
| `localStorage` + `JSON.stringify/parse` | js-09, react-04 (useLocalStorage) |
| `useEffect` + dependency array + cleanup | react-03, react-04, react-05, react-06 |
| `createContext` + `Provider` + `useContext` | react-05, react-07 |
| `useReducer` + action types | react-07, react-boss |
| `performance.mark` + `measure` | js-08 only |
| Meta tags + JSON-LD + og: tags | html-08, html-boss |

**Shared profile opportunities for this group:**
- `asyncFetchChallenge` — js-04, react-03, react-08: `has-fetch-call`, `has-async-await`, `has-try-catch`, `has-loading-and-error-state`
- `localStorageChallenge` — js-09, react-04 (useLocalStorage): `has-localstorage-setitem`, `has-json-stringify`, `has-json-parse`
- `reactEffectChallenge` — react-03, react-04: `has-useeffect`, `has-dependency-array`, `has-cleanup-return`
- `reactContextChallenge` — react-05, react-07: `has-createcontext`, `has-context-provider`, `has-usecontext`
- `seoMetaChallenge` — html-08, html-boss (o5): `has-meta-description`, `has-og-tags`, `has-json-ld-script`, `has-canonical-link`
- `reactStateManagementChallenge` — react-07, react-boss: `has-usereducer`, `has-min-5-action-types`, `has-context-provider`
- `reactQueryChallenge` — react-08: `has-queryclientprovider`, `has-usequery`, `has-usemutation`
- `reactTestChallenge` — react-09: `has-render-rtl`, `has-userevent`, `has-msw-or-mock`, `has-renderhook`

---

### 14 · Bosses

| Quest ID | Quest Name | Existing `validationProfile` |
|---|---|---|
| `html-boss` | ⚔️ The Full-Page Dungeon | *(none)* |
| `css-boss` | ⚔️ The Grand Design System | *(none)* |
| `js-boss` | ⚔️ The Vanilla SPA Colossus | *(none)* |
| `react-boss` | ⚔️ The Full-Stack React Citadel | *(none)* |

Boss quests are composites — each objective reuses rules from 2–4 other profiles. They should not define new rules; they should **reference existing profiles** at the objective level.

**Shared profile opportunity:** `bossQuestChallenge` — a meta-profile that sets:
- `requiresManualReview: true`
- `minPassingObjectives: all` (no partial credit)
- `lighthouseThreshold: { accessibility: 100, performance: 90 }` (where applicable)

---

## Consolidated Profile Recommendations

| Profile ID | Tier | Quests Covered | Key Rules |
|---|---|---|---|
| `htmlDocumentChallenge` | Novice | html-01 | doctype, html/head/body tags, title, meta, heading, img+alt |
| `navigationChallenge` | Novice | html-02 | nav landmark, ≥5 links, fragment anchor, rel security |
| `tableChallenge` | Novice | html-03 | thead/tbody/tfoot, th+scope, colspan, rowspan |
| `formChallenge` | Apprentice | html-04 | input types, label+for/id, required/minlength/pattern, fieldset+legend |
| `semanticPageChallenge` | Apprentice | html-05, html-boss-o1 | header/main/footer/article/section/aside, time+datetime, figure+figcaption |
| `mediaEmbedChallenge` | Apprentice | html-06, html-boss-o4 | picture+source+webp, video+poster+track, audio+controls |
| `ariaChallenge` | Journeyman | html-07 | skip-link, aria-role, aria-label, aria-live, manual audit |
| `nativeInteractiveChallenge` | Journeyman | html-09, faq-workshop | details+summary, dialog+showModal, popover API |
| `seoMetaChallenge` | Journeyman | html-08, html-boss-o5 | meta description/viewport/charset/robots, og: tags, JSON-LD, canonical |
| `cssTokensChallenge` | Novice | css-01 | :root, custom properties, HSL/oklch, prefers-color-scheme |
| `cssCardChallenge` | Novice | css-02, css-03, css-04 | box-sizing, padding, border, border-radius, margin |
| `flexboxLayoutChallenge` | Apprentice | css-03 | display:flex, flex-wrap, gap, align-items, justify-content |
| `cssGridChallenge` | Journeyman | css-04, css-boss-o3 | display:grid, grid-template-areas, minmax, repeat, subgrid |
| `cssAnimationChallenge` | Journeyman | css-06 | @keyframes, transition, prefers-reduced-motion, transform+opacity only |
| `responsiveLayoutChallenge` | Journeyman | css-07 | clamp, container-type, @container, :has() |
| `cssAdvancedTokensChallenge` | Expert | css-08 | @property, inherits, initial-value, scoped variables |
| `scrollDrivenChallenge` | Expert | css-09 | animation-timeline:scroll(), view-timeline, position:sticky |
| `asyncFetchChallenge` | Apprentice | js-04, react-03, react-08 | fetch, async/await, try/catch, loading+error state |
| `esModuleChallenge` | Journeyman | js-07 | export, import, export-from (barrel), dynamic import() |
| `eventDelegationChallenge` | Journeyman | js-06 | parent listener, event.target, closest(), stopPropagation, preventDefault |
| `localStorageChallenge` | Expert | js-09, react-04 | localStorage.setItem/getItem, JSON.stringify/parse |
| `reactComponentChallenge` | Novice | react-01 | functional component, props, JSX expression, ≥3 composed children |
| `reactFormChallenge` | Novice | react-02 | useState, controlled input (value+onChange), functional setState |
| `reactEffectChallenge` | Apprentice | react-03, react-04 | useEffect, dependency array, cleanup return |
| `reactContextChallenge` | Journeyman | react-05, react-07 | createContext, Provider, useContext, useMemo for value stability |
| `reactStateManagementChallenge` | Journeyman | react-07 | useReducer, ≥5 action types, context+reducer split |
| `reactQueryChallenge` | Expert | react-08 | QueryClientProvider, useQuery, useMutation, optimistic update |
| `reactTestChallenge` | Expert | react-09 | RTL render, userEvent, MSW/mock fetch, renderHook |
| `bossQuestChallenge` | Boss | html-boss, css-boss, js-boss, react-boss | requiresManualReview, all objectives required, Lighthouse thresholds |

---

## Profile Reuse Count

Sorting by how many quests benefit from each profile:

| Rank | Profile | Quests Covered |
|---|---|---|
| 1 | `asyncFetchChallenge` | 3 (js-04, react-03, react-08) + partial in js-boss |
| 2 | `reactContextChallenge` | 2 (react-05, react-07) |
| 3 | `seoMetaChallenge` | 2 (html-08, html-boss-o5) |
| 4 | `mediaEmbedChallenge` | 2 (html-06, html-boss-o4) |
| 5 | `semanticPageChallenge` | 2 (html-05, html-boss-o1) |
| 6 | `cssCardChallenge` | 3 (css-02, css-03 partial, css-04 partial) |
| 7 | `cssGridChallenge` | 2 (css-04, css-boss-o3) |
| 8 | `localStorageChallenge` | 2 (js-09, react-04) |
| 9 | `reactEffectChallenge` | 2 (react-03, react-04) |
| — | All others | 1 quest each (but consolidate inline rules) |

---

## Quests Currently Missing a `validationProfile`

These quests use only inline `validation` on each objective and would benefit from being assigned a profile:

```
html-01  → htmlDocumentChallenge
html-05  → semanticPageChallenge
html-06  → mediaEmbedChallenge
html-07  → ariaChallenge
html-08  → seoMetaChallenge
html-09  → nativeInteractiveChallenge
html-boss→ bossQuestChallenge
css-01   → cssTokensChallenge
css-02   → cssCardChallenge
css-04   → cssGridChallenge
css-05   → (typographyChallenge — new)
css-06   → cssAnimationChallenge
css-08   → cssAdvancedTokensChallenge
css-09   → scrollDrivenChallenge
css-boss → bossQuestChallenge
js-01    → (jsVariablesChallenge — new)
js-02    → (domManipulationChallenge — new)
js-03    → (arrayMethodsChallenge — new)
js-04    → asyncFetchChallenge
js-05    → (closureChallenge — new)
js-06    → eventDelegationChallenge
js-07    → esModuleChallenge
js-08    → (jsPerformanceChallenge — new)
js-09    → localStorageChallenge
js-boss  → bossQuestChallenge
react-01 → reactComponentChallenge
react-02 → reactFormChallenge
react-03 → reactEffectChallenge
react-04 → reactEffectChallenge
react-05 → reactContextChallenge
react-06 → (reactPerformanceChallenge — new)
react-07 → reactStateManagementChallenge
react-08 → reactQueryChallenge
react-09 → reactTestChallenge
react-boss → bossQuestChallenge
```

Profiles marked **"— new"** do not overlap with any existing profile and each covers only one quest; they are lower priority to build but should still be created so every quest has a profile.
