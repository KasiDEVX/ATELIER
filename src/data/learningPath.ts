import type { ObjectiveValidationConfig } from '../types/validation';

export type Difficulty = "Novice" | "Apprentice" | "Journeyman" | "Expert" | "Boss";

export interface ObjectiveHint {
  explanation: string;
  code: string;
  commonMistake?: string;
}

export interface Objective {
  id: string;
  description: string;
  hint?: ObjectiveHint;
  completed?: boolean;
  validation?: ObjectiveValidationConfig;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  objectives: Objective[];
  difficulty: Difficulty;
  xpReward: number;
  estimatedTime: string;
  isBossQuest?: boolean;
}

export interface QuestSection {
  category: "HTML" | "CSS" | "JavaScript" | "React";
  quests: Quest[];
}

// ─────────────────────────────────────────────
// HTML QUESTS
// ─────────────────────────────────────────────

const htmlQuests: Quest[] = [
  {
    id: "html-01",
    title: "The First Page",
    description:
      "Every great journey starts with a single tag. Build your very first HTML page from scratch and understand the fundamental skeleton of the web.",
    objectives: [
      {
        id: "html-01-o1",
        description: "Create a valid HTML5 document with DOCTYPE, <html>, <head>, and <body>",
        hint: {
          explanation: 'Every HTML page needs a DOCTYPE declaration plus the three root elements. The DOCTYPE tells the browser to use standards mode; omitting it can cause quirky rendering differences.',
          code: `<!DOCTYPE html>
<html lang="en">
  <head>...</head>
  <body>...</body>
</html>`,
          commonMistake: 'Forgetting lang="en" on <html> is one of the most common oversights — it\'s required for screen readers and SEO.',
        },
        validation: { type: 'rule-based', rules: ['contains-doctype', 'contains-html-tag', 'contains-head-tag', 'contains-body-tag'] }
      },
      {
        id: "html-01-o2",
        description: "Add a <title> tag and at least one <meta> tag",
        hint: {
          explanation: 'The <title> sets the browser tab text and is critical for SEO. Meta tags supply page-level metadata like character encoding and viewport behaviour to the browser before the page renders.',
          code: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My First Page</title>
</head>`,
          commonMistake: 'Placing <meta charset> anywhere other than the very first line of <head> can cause garbled characters on some browsers.',
        },
        validation: { type: 'rule-based', rules: ['contains-title-tag', 'contains-meta-tag'] }
      },
      {
        id: "html-01-o3",
        description: "Include a heading, a paragraph, and an image with alt text",
        hint: {
          explanation: 'Headings create document hierarchy, paragraphs hold body text, and the alt attribute on images is what assistive technologies read aloud to users who cannot see the image.',
          code: `<h1>Welcome</h1>
<p>This is my first paragraph.</p>
<img src="cat.jpg" alt="A tabby cat sitting on a windowsill">`,
          commonMistake: 'An empty alt="" is valid only for decorative images. Content images must have meaningful, descriptive alt text.',
        },
        validation: { type: 'rule-based', rules: ['contains-heading-tag', 'contains-p-tag', 'contains-img-with-alt'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 100,
    estimatedTime: "30 min",
  },
  {
    id: "html-02",
    title: "The Navigator's Map",
    description:
      "Build a semantic navigation structure that guides users through multiple pages. Master the art of links, anchors, and nav landmarks.",
    objectives: [
      {
        id: "html-02-o1",
        description: "Create a <nav> element with at least 5 internal links",
        hint: {
          explanation: 'Wrapping your links inside a <nav> landmark signals navigation to browsers and assistive tech. Internal links use relative paths or root-relative paths like /about.',
          code: `<nav>
  <a href="/">Home</a>
  <a href="/about">About</a>
  <a href="/blog">Blog</a>
  <a href="/work">Work</a>
  <a href="/contact">Contact</a>
</nav>`,
          commonMistake: 'Using <div class="nav"> instead of <nav> loses the landmark role — always prefer the semantic element.',
        },
        validation: { type: 'rule-based', rules: ['contains-nav-tag', 'contains-min-5-anchor-tags'] }
      },
      {
        id: "html-02-o2",
        description: "Add an anchor that jumps to a section on the same page",
        hint: {
          explanation: 'An anchor with href="#section-id" jumps the page to the element with that matching id. This is called an in-page (fragment) link and is perfect for tables of contents.',
          code: `<a href="#about">Jump to About</a>
...
<section id="about">
  <h2>About</h2>
</section>`,
          commonMistake: 'The id on the target element must match exactly — IDs are case-sensitive.',
        },
        validation: { type: 'rule-based', rules: ['contains-hash-href-anchor'] }
      },
      {
        id: "html-02-o3",
        description: "Use rel='noopener noreferrer' on external links",
        hint: {
          explanation: 'When linking to an external site with target="_blank", add rel="noopener noreferrer" to prevent the new tab from accessing your page via window.opener (a security vulnerability).',
          code: '<a href="https://example.com" target="_blank" rel="noopener noreferrer">Visit Example</a>',
          commonMistake: 'Omitting rel="noopener" is a known security risk — the opened page can redirect your page via window.opener.location.',
        },
        validation: { type: 'rule-based', rules: ['contains-noopener-noreferrer'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 150,
    estimatedTime: "45 min",
  },
  {
    id: "html-03",
    title: "The Table of Elements",
    description:
      "Data lives in tables. Build a structured, accessible HTML table that displays meaningful information with headers, footers, and spanning cells.",
    objectives: [
      {
        id: "html-03-o1",
        description: "Create a table with <thead>, <tbody>, and <tfoot>",
        hint: {
          explanation: '<thead>, <tbody>, and <tfoot> let browsers render large tables efficiently and give assistive tech the right context for header vs data vs summary rows.',
          code: `<table>
  <thead><tr><th>Name</th><th>Score</th></tr></thead>
  <tbody><tr><td>Alice</td><td>95</td></tr></tbody>
  <tfoot><tr><td>Average</td><td>95</td></tr></tfoot>
</table>`,
          commonMistake: 'Skipping <tbody> forces the browser to infer it — always be explicit to avoid cross-browser rendering bugs.',
        },
        validation: { type: 'rule-based', rules: ['contains-thead-tag', 'contains-tbody-tag', 'contains-tfoot-tag'] }
      },
      {
        id: "html-03-o2",
        description: "Use <th scope='col'> and <th scope='row'> correctly",
        hint: {
          explanation: 'scope="col" tells screen readers this header cell describes its column; scope="row" describes its row. Without scope, users navigating by table have no idea which header applies.',
          code: `<thead>
  <tr>
    <th scope="col">Product</th>
    <th scope="col">Price</th>
  </tr>
</thead>
<tbody>
  <tr>
    <th scope="row">Widget</th>
    <td>$9.99</td>
  </tr>
</tbody>`,
          commonMistake: 'Using <td> instead of <th> for header cells loses the bold styling and the semantic meaning for accessibility.',
        },
        validation: { type: 'rule-based', rules: ['contains-th-scope-col', 'contains-th-scope-row'] }
      },
      {
        id: "html-03-o3",
        description: "Implement at least one colspan and one rowspan",
        hint: {
          explanation: 'colspan makes a cell stretch across multiple columns; rowspan makes it stretch across multiple rows. Both attributes take a number representing how many cells to span.',
          code: `<tr>
  <td colspan="2">Spans 2 columns</td>
</tr>
<tr>
  <td rowspan="2">Spans 2 rows</td>
  <td>Normal cell</td>
</tr>`,
          commonMistake: 'When you span cells, you must remove the cells they replace from subsequent rows or you will get misaligned columns.',
        },
        validation: { type: 'rule-based', rules: ['contains-colspan-attr', 'contains-rowspan-attr'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 175,
    estimatedTime: "1 hr",
  },
  {
    id: "html-04",
    title: "The Form Wizard",
    description:
      "Forms are the gateways of the web. Build a complete multi-field form with validation attributes, fieldsets, and accessible labels.",
    objectives: [
      {
        id: "html-04-o1",
        description: "Create a form with text, email, password, radio, checkbox, select, and textarea fields",
        hint: {
          explanation: 'HTML forms support many input types natively — each renders an appropriate UI and triggers mobile keyboards. Using the right type gets you built-in browser validation for free.',
          code: `<form>
  <input type="text" name="name">
  <input type="email" name="email">
  <input type="password" name="pwd">
  <input type="radio" name="role" value="admin">
  <input type="checkbox" name="agree">
  <select name="country"><option>India</option></select>
  <textarea name="bio"></textarea>
</form>`,
          commonMistake: 'Using type="text" for email or password skips browser validation and the right mobile keyboard layout.',
        },
        validation: { type: 'rule-based', rules: ['contains-form-tag'] }
      },
      {
        id: "html-04-o2",
        description: "Associate every input with a <label> using for/id",
        hint: {
          explanation: 'The for attribute on <label> must match the id of its input exactly. This creates a programmatic link so clicking the label focuses the input, and screen readers announce the label when the field is focused.',
          code: `<label for="username">Username</label>
<input type="text" id="username" name="username">`,
          commonMistake: 'Wrapping the input inside the label is an alternative, but explicit for/id is more robust across all assistive tech.',
        },
        validation: { type: 'rule-based', rules: ['contains-label-tag'] }
      },
      {
        id: "html-04-o3",
        description: "Add required, minlength, pattern, and placeholder attributes where appropriate",
        hint: {
          explanation: 'HTML5 validation attributes let the browser enforce rules before the form is submitted. required prevents empty submission, minlength sets a character floor, and pattern accepts a regex.',
          code: `<input type="email" name="email" required placeholder="you@example.com">
<input type="password" name="pwd" minlength="8" required>
<input type="text" name="zip" pattern="[0-9]{5}" title="5-digit zip code">`,
          commonMistake: 'pattern only validates when the field has a value — combine it with required if the field is mandatory.',
        },
        validation: { type: 'manual' }
      },
      {
        id: "html-04-o4",
        description: "Group related fields inside a <fieldset> with a <legend>",
        hint: {
          explanation: '<fieldset> visually and semantically groups related fields; <legend> provides the group caption that screen readers announce before reading each field in the group.',
          code: `<fieldset>
  <legend>Delivery Address</legend>
  <label for="street">Street</label>
  <input type="text" id="street" name="street">
  <label for="city">City</label>
  <input type="text" id="city" name="city">
</fieldset>`,
          commonMistake: 'Do not use <fieldset> purely for visual borders — it carries semantic meaning and should group logically related controls.',
        },
        validation: { type: 'rule-based', rules: ['contains-fieldset', 'contains-legend'] }
      },
    ],
    difficulty: "Apprentice",
    xpReward: 250,
    estimatedTime: "1.5 hr",
  },
  {
    id: "html-05",
    title: "Semantic Architect",
    description:
      "Ditch the <div> soup. Redesign a page to use proper HTML5 semantic elements that communicate meaning to browsers, search engines, and assistive tech.",
    objectives: [
      {
        id: "html-05-o1",
        description: "Use <header>, <main>, <footer>, <article>, <section>, and <aside> correctly",
        hint: {
          explanation: 'Semantic elements describe the purpose of content, not its appearance. <main> wraps the unique content of the page, <article> is self-contained content, <aside> is tangentially related content.',
          code: `<body>
  <header>...</header>
  <main>
    <article>...</article>
    <aside>...</aside>
  </main>
  <footer>...</footer>
</body>`,
          commonMistake: 'A page should have only one <main> element. Multiple <header> and <footer> elements are fine — each section can have its own.',
        },
        validation: { type: 'rule-based', rules: ['contains-header-tag', 'contains-main-tag', 'contains-footer-tag', 'contains-article-tag', 'contains-section-tag', 'contains-aside-tag'] }
      },
      {
        id: "html-05-o2",
        description: "Ensure the page passes an HTML validator with zero errors",
        hint: {
          explanation: 'The W3C Markup Validation Service checks your HTML against the spec. Zero errors means the browser can parse your page predictably with no guessing.',
          code: `# Paste your HTML at https://validator.w3.org or use the CLI:
npx html-validate index.html`,
          commonMistake: 'Validation errors are often caused by missing closing tags, incorrectly nested elements, or duplicate IDs.',
        },
        validation: { type: 'manual' }
      },
      {
        id: "html-05-o3",
        description: "Add structured <time> elements with datetime attributes",
        hint: {
          explanation: 'The <time> element marks up dates/times in a human-readable format while the machine-readable datetime attribute provides the ISO 8601 value parsers and search engines use.',
          code: `<p>Published on <time datetime="2024-03-15">March 15, 2024</time></p>
<p>Opens at <time datetime="09:00">9 AM</time></p>`,
          commonMistake: 'Without datetime, the <time> element loses its machine-readable value — always include it even if the content already looks like a date.',
        },
        validation: { type: 'rule-based', rules: ['contains-time-tag', 'contains-datetime-attr'] }
      },
      {
        id: "html-05-o4",
        description: "Use <figure> and <figcaption> for all media",
        hint: {
          explanation: '<figure> is the semantic container for self-contained media and <figcaption> provides its caption. Together they associate the caption with the media without needing ARIA.',
          code: `<figure>
  <img src="chart.png" alt="Bar chart showing Q1 revenue">
  <figcaption>Figure 1: Q1 2024 Revenue by Region</figcaption>
</figure>`,
          commonMistake: 'alt and <figcaption> serve different purposes — alt is the fallback for screen readers, figcaption is a visible caption for all users.',
        },
        validation: { type: 'rule-based', rules: ['contains-figure-tag', 'contains-figcaption-tag'] }
      },
    ],
    difficulty: "Apprentice",
    xpReward: 300,
    estimatedTime: "2 hr",
  },
  {
    id: "html-06",
    title: "The Media Vault",
    description:
      "Bring pages to life with responsive images, video, and audio. Master the <picture> element, srcset, and native media controls.",
    objectives: [
      {
        id: "html-06-o1",
        description: "Implement a <picture> element with at least 3 breakpoint sources and WebP fallback",
        hint: {
          explanation: 'The <picture> element lets the browser pick the best image source. Use <source> for breakpoints and modern formats, with <img> as the required fallback.',
          code: `<picture>
  <source media="(min-width: 1024px)" srcset="hero-lg.webp" type="image/webp">
  <source media="(min-width: 640px)" srcset="hero-md.webp" type="image/webp">
  <source srcset="hero-sm.webp" type="image/webp">
  <img src="hero-sm.jpg" alt="Team photo">
</picture>`,
          commonMistake: 'The browser picks the first <source> that matches, so order from most specific to least specific.',
        },
        validation: { type: 'rule-based', rules: ['contains-picture-tag', 'contains-min-3-source-tags', 'contains-webp-source'] }
      },
      {
        id: "html-06-o2",
        description: "Embed a <video> with multiple <source> formats, poster, and captions via <track>",
        hint: {
          explanation: 'The <video> element accepts multiple <source> tags so browsers can pick a supported format. poster shows a thumbnail before play; <track> adds subtitles or captions.',
          code: `<video controls poster="thumbnail.jpg" width="800">
  <source src="video.webm" type="video/webm">
  <source src="video.mp4" type="video/mp4">
  <track src="captions.vtt" kind="captions" srclang="en" label="English" default>
  Your browser does not support video.
</video>`,
          commonMistake: 'Omitting captions makes video inaccessible to deaf users and often fails WCAG 2.1 AA compliance.',
        },
        validation: { type: 'rule-based', rules: ['contains-video-tag', 'contains-poster-attr', 'contains-track-tag'] }
      },
      {
        id: "html-06-o3",
        description: "Embed an <audio> player with controls and fallback text",
        hint: {
          explanation: 'The <audio> element works like <video> but for sound. The controls attribute renders native playback UI; always include fallback text for browsers that do not support the element.',
          code: `<audio controls>
  <source src="podcast.ogg" type="audio/ogg">
  <source src="podcast.mp3" type="audio/mpeg">
  Your browser does not support audio.
</audio>`,
          commonMistake: 'Adding autoplay without muted violates browser autoplay policies and will often be silently blocked.',
        },
        validation: { type: 'rule-based', rules: ['contains-audio-tag', 'contains-controls-attr'] }
      },
    ],
    difficulty: "Apprentice",
    xpReward: 275,
    estimatedTime: "2 hr",
  },
  {
    id: "html-07",
    title: "Accessibility Champion",
    description:
      "Make the web usable for everyone. Audit and upgrade a page to meet WCAG 2.1 AA standards using ARIA roles, live regions, and skip links.",
    objectives: [
      {
        id: "html-07-o1",
        description: "Add a skip-to-main-content link as the first focusable element",
        hint: {
          explanation: 'A skip link lets keyboard and screen-reader users jump over repetitive navigation directly to the page content. It is the first thing in the DOM and should become visible on focus.',
          code: `.skip-link { position: absolute; top: -100%; }
.skip-link:focus { top: 0; }

// HTML:
<a class="skip-link" href="#main-content">Skip to main content</a>
<main id="main-content">...</main>`,
          commonMistake: 'Hiding the skip link with display:none removes it from the tab order entirely — use a negative position offset instead.',
        },
        validation: { type: 'rule-based', rules: ['contains-skip-link'] }
      },
      {
        id: "html-07-o2",
        description: "Apply correct ARIA roles, labels, and descriptions to all interactive elements",
        hint: {
          explanation: 'ARIA attributes describe UI roles and states to assistive tech. Only add ARIA when native HTML semantics are not sufficient — the first rule of ARIA is to not use it if a native element works.',
          code: `<button aria-label="Close dialog" aria-pressed="false">
  <svg aria-hidden="true">...</svg>
</button>`,
          commonMistake: 'aria-label overrides visible text for screen readers — make sure it is accurate, concise, and matches user intent.',
        },
        validation: { type: 'rule-based', rules: ['contains-aria-role', 'contains-aria-label'] }
      },
      {
        id: "html-07-o3",
        description: "Pass an automated accessibility audit with zero critical issues",
        hint: {
          explanation: 'Automated tools like axe-core or Lighthouse catch around 30-40% of real-world accessibility issues. Zero critical issues is your minimum bar, not your ceiling.',
          code: `# Run axe in the browser console:
axe.run().then(r => console.log(r.violations))

# Or via CLI:
npx axe http://localhost:3000`,
          commonMistake: 'Passing automated checks does not guarantee accessibility — also test manually with a keyboard and screen reader.',
        },
        validation: { type: 'manual' }
      },
      {
        id: "html-07-o4",
        description: "Add an aria-live region for dynamic status messages",
        hint: {
          explanation: 'aria-live regions announce dynamic content changes to screen readers without requiring the user to navigate there. polite waits for the user to finish; assertive interrupts immediately.',
          code: `<div aria-live="polite" aria-atomic="true">
  <!-- Inject status messages here via JS -->
</div>

// JS:
statusEl.textContent = "Form submitted successfully!";`,
          commonMistake: 'Do not use aria-live="assertive" unless the update is truly urgent — it interrupts the user mid-sentence.',
        },
        validation: { type: 'rule-based', rules: ['contains-aria-live'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 400,
    estimatedTime: "3 hr",
  },
  {
    id: "html-08",
    title: "SEO Spellbook",
    description:
      "Craft HTML that search engines love. Add meta tags, Open Graph, structured data (JSON-LD), and canonical URLs to a real page.",
    objectives: [
      {
        id: "html-08-o1",
        description: "Add all essential <meta> tags: description, viewport, charset, robots",
        hint: {
          explanation: 'These four meta tags are the bare minimum for any page: charset prevents encoding issues, viewport makes mobile layout work, description provides the search-result snippet, and robots controls crawler behaviour.',
          code: `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="A concise page description under 160 characters.">
<meta name="robots" content="index, follow">`,
          commonMistake: 'Descriptions over 160 characters are truncated by search engines — keep them punchy and descriptive.',
        },
        validation: { type: 'rule-based', rules: ['contains-meta-description', 'contains-meta-viewport', 'contains-meta-charset', 'contains-meta-robots'] }
      },
      {
        id: "html-08-o2",
        description: "Implement Open Graph and Twitter card meta tags",
        hint: {
          explanation: 'Open Graph tags control how your page looks when shared on social platforms. Twitter card tags do the same for X/Twitter. Both are placed in <head>.',
          code: `<meta property="og:title" content="Page Title">
<meta property="og:description" content="Brief description">
<meta property="og:image" content="https://example.com/share.jpg">
<meta property="og:url" content="https://example.com/page">
<meta name="twitter:card" content="summary_large_image">`,
          commonMistake: 'og:image should be at least 1200x630px — smaller images may be ignored or displayed poorly when shared.',
        },
        validation: { type: 'rule-based', rules: ['contains-og-meta-tags', 'contains-twitter-meta-tags'] }
      },
      {
        id: "html-08-o3",
        description: "Embed a JSON-LD Article schema in a <script type='application/ld+json'>",
        hint: {
          explanation: 'JSON-LD is Google\'s preferred format for structured data. Embedding it in a <script> tag keeps it separate from your visible HTML and makes it easy for crawlers to parse.',
          code: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "My Article",
  "author": { "@type": "Person", "name": "Jane Doe" },
  "datePublished": "2024-03-15"
}
</script>`,
          commonMistake: 'Validate your JSON-LD at schema.org/validator — a single typo breaks the whole block.',
        },
        validation: { type: 'rule-based', rules: ['contains-json-ld-script'] }
      },
      {
        id: "html-08-o4",
        description: "Add a <link rel='canonical'> and a sitemap reference",
        hint: {
          explanation: 'A canonical link tells search engines which URL is the authoritative version of a page, preventing duplicate content penalties when the same content is reachable via multiple URLs.',
          code: `<link rel="canonical" href="https://example.com/the-definitive-url">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">`,
          commonMistake: 'Always use absolute URLs in canonical and sitemap link tags — relative URLs can be misinterpreted.',
        },
        validation: { type: 'rule-based', rules: ['contains-canonical-link', 'contains-sitemap-link'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 375,
    estimatedTime: "2.5 hr",
  },
  {
    id: "html-09",
    title: "The Interactive Widget Workshop",
    description:
      "HTML5 ships with powerful interactive elements. Build an accordion, a disclosure widget, and a dialog using only <details>, <summary>, and <dialog> — no JS required.",
    objectives: [
      {
        id: "html-09-o1",
        description: "Build an FAQ accordion using only <details> and <summary>",
        hint: {
          explanation: 'The <details> element is a native disclosure widget that toggles open/closed without JavaScript. Its <summary> child becomes the always-visible clickable heading.',
          code: `<details>
  <summary>What is HTML?</summary>
  <p>HyperText Markup Language is the standard language for web pages.</p>
</details>`,
          commonMistake: 'Avoid putting interactive elements inside <summary> — the entire summary is already clickable.',
        },
        validation: { type: 'rule-based', rules: ['contains-details-tag', 'contains-summary-tag'] }
      },
      {
        id: "html-09-o2",
        description: "Implement a native <dialog> modal triggered by a <button>",
        hint: {
          explanation: 'The <dialog> element is a native modal. Call .showModal() to open it as a true modal with backdrop and focus trap, and .close() to dismiss it.',
          code: `<dialog id="myDialog">
  <p>Are you sure?</p>
  <button onclick="myDialog.close()">Close</button>
</dialog>
<button onclick="myDialog.showModal()">Open</button>`,
          commonMistake: 'Do not use dialog.show() when you want a modal — it opens without the backdrop or focus trap. Use .showModal() instead.',
        },
        validation: { type: 'rule-based', rules: ['contains-dialog-tag', 'contains-button-tag'] }
      },
      {
        id: "html-09-o3",
        description: "Use the popover API to build a tooltip without JavaScript",
        hint: {
          explanation: 'The Popover API (popover attribute + popovertarget) creates lightweight, auto-dismissing overlays entirely in HTML with no JavaScript needed for basic show/hide.',
          code: `<button popovertarget="tip">Show tip</button>
<div id="tip" popover>
  This is a tooltip!
</div>`,
          commonMistake: 'The popovertarget value must match the id of the target element exactly.',
        },
        validation: { type: 'rule-based', rules: ['contains-popover-attr', 'contains-popovertarget-attr'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 425,
    estimatedTime: "3 hr",
  },
  {
    id: "html-boss",
    title: "⚔️ BOSS: The Full-Page Dungeon",
    description:
      "The ultimate HTML trial. Build a fully semantic, accessible, SEO-optimised, media-rich multi-section landing page that validates perfectly and scores 100 on Lighthouse accessibility. This is your HTML mastery proof.",
    objectives: [
      {
        id: "html-boss-o1",
        description: "Build a 6-section landing page using only semantic HTML5 elements",
        hint: {
          explanation: 'A 6-section landing page typically maps to: <header> for the hero/nav, then 4-5 <section> or <article> elements inside <main>, then <footer>.',
          code: `<body>
  <header>...</header>
  <main>
    <section id="features">...</section>
    <section id="about">...</section>
    <section id="testimonials">...</section>
    <section id="pricing">...</section>
    <section id="cta">...</section>
  </main>
  <footer>...</footer>
</body>`,
          commonMistake: 'Using <div> instead of <section> for major regions loses landmark navigation for screen reader users.',
        },
        validation: { type: 'rule-based', rules: ['contains-header-tag', 'contains-main-tag', 'contains-footer-tag', 'contains-min-6-section-or-article-tags'] }
      },
      {
        id: "html-boss-o2",
        description: "Pass W3C HTML validator with zero errors or warnings",
        hint: {
          explanation: 'Paste your HTML into validator.w3.org or run npx html-validate locally. Warnings count — fix them too.',
          code: `npx html-validate index.html
# Should output: index.html: no errors`,
          commonMistake: 'Common validation errors: missing alt on images, duplicate IDs, block elements inside inline elements.',
        },
        validation: { type: 'manual' }
      },
      {
        id: "html-boss-o3",
        description: "Score 100 on Lighthouse Accessibility audit",
        hint: {
          explanation: 'Run Lighthouse in Chrome DevTools under the Accessibility category. A score of 100 means every audited rule passes; it is achievable with correct semantics, labels, contrast, and ARIA.',
          code: `# In Chrome DevTools:
# 1. Open DevTools -> Lighthouse
# 2. Check Accessibility
# 3. Analyse page -> aim for 100`,
          commonMistake: 'Low contrast text is the most common reason for sub-100 scores — use a contrast ratio checker during design.',
        },
        validation: { type: 'manual' }
      },
      {
        id: "html-boss-o4",
        description: "Include responsive images, a native video embed, and an accessible form",
        hint: {
          explanation: 'Combine the media techniques from quest html-06: <picture> for responsive images, <video> with <source> and <track>, and a fully labelled form with fieldsets.',
          code: `<picture>...</picture>
<video controls poster="thumb.jpg">
  <source src="v.webm" type="video/webm">
  <track kind="captions" src="c.vtt" srclang="en">
</video>
<form>
  <fieldset><legend>Contact</legend>...</fieldset>
</form>`,
        },
        validation: { type: 'rule-based', rules: ['contains-picture-tag', 'contains-video-tag', 'contains-form-tag', 'contains-label-tag'] }
      },
      {
        id: "html-boss-o5",
        description: "Implement full JSON-LD structured data and Open Graph meta tags",
        hint: {
          explanation: 'JSON-LD structured data goes in <script type="application/ld+json"> inside <head>. Open Graph tags must also be in <head> as <meta property> tags.',
          code: `<head>
  <meta property="og:title" content="...">
  <meta property="og:image" content="...">
  <script type="application/ld+json">
  {"@context":"https://schema.org","@type":"WebPage"}
  </script>
</head>`,
          commonMistake: 'Forgetting og:image means your link will not show a preview image when shared on social media.',
        },
        validation: { type: 'rule-based', rules: ['contains-json-ld-script', 'contains-og-meta-tags'] }
      },
      {
        id: "html-boss-o6",
        description: "Ensure full keyboard navigability with visible focus indicators",
        hint: {
          explanation: 'Keyboard navigability means every interactive element is reachable and usable via Tab, Shift+Tab, Enter, Space, and arrow keys. The skip link must be the first focusable element.',
          code: `:focus-visible {
  outline: 3px solid #005FCC;
  outline-offset: 2px;
}`,
          commonMistake: 'Never use outline: none without providing an alternative focus indicator — this renders the page unusable for keyboard users.',
        },
        validation: { type: 'rule-based', rules: ['contains-skip-link', 'contains-focus-visible-style'] }
      },
    ],
    difficulty: "Boss",
    xpReward: 1000,
    estimatedTime: "6 hr",
    isBossQuest: true,
  },
];

// ─────────────────────────────────────────────
// CSS QUESTS
// ─────────────────────────────────────────────

const cssQuests: Quest[] = [
  {
    id: "css-01",
    title: "The Colorsmith",
    description:
      "Master CSS color systems. Implement a cohesive color palette using custom properties, HSL, and oklch to build a theme-ready design token system.",
    objectives: [
      {
        id: "css-01-o1",
        description: "Define a full palette of CSS custom properties on :root",
        hint: {
          explanation: 'CSS custom properties (variables) defined on :root are available everywhere in the stylesheet. They are the foundation of a design token system because changing one value updates every component that references it.',
          code: `:root {
  --color-brand: hsl(220 90% 56%);
  --color-surface: hsl(0 0% 100%);
  --color-text: hsl(220 10% 15%);
}

.button { background: var(--color-brand); }`,
          commonMistake: 'Misspelling a custom property name silently falls back to the initial value — double-check names and use a linter.',
        },
        validation: { type: 'rule-based', rules: ['contains-root-selector', 'contains-css-custom-properties'] }
      },
      {
        id: "css-01-o2",
        description: "Use HSL and oklch color functions to create tints and shades",
        hint: {
          explanation: 'HSL makes it intuitive to create tints and shades of the same hue by adjusting lightness. oklch is more perceptually uniform and better for accessible contrast.',
          code: `:root {
  --blue-300: hsl(220 90% 70%);
  --blue-500: hsl(220 90% 56%);
  --blue-700: hsl(220 90% 35%);
  --accent: oklch(65% 0.2 250);
}`,
          commonMistake: 'oklch has better browser support than oklab but still needs a fallback for older browsers.',
        },
        validation: { type: 'rule-based', rules: ['contains-hsl-color', 'contains-oklch-color'] }
      },
      {
        id: "css-01-o3",
        description: "Build a light/dark theme toggle with color-scheme and prefers-color-scheme",
        hint: {
          explanation: 'prefers-color-scheme detects the OS-level dark/light preference. color-scheme tells the browser to adapt scrollbars, form controls, and backgrounds automatically.',
          code: `:root {
  color-scheme: light dark;
  --bg: white;
  --text: black;
}
@media (prefers-color-scheme: dark) {
  :root { --bg: #0f0f0f; --text: #e0e0e0; }
}
body { background: var(--bg); color: var(--text); }`,
          commonMistake: 'Without color-scheme: light dark, browser-native elements will not switch to dark mode even when everything else does.',
        },
        validation: { type: 'rule-based', rules: ['contains-color-scheme-property', 'contains-prefers-color-scheme-media'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 150,
    estimatedTime: "1 hr",
  },
  {
    id: "css-02",
    title: "The Box Model Gladiator",
    description:
      "Understand the fundamental rules that govern all layout. Master margin, padding, border, and box-sizing without once touching a layout tool.",
    objectives: [
      {
        id: "css-02-o1",
        description: "Set box-sizing: border-box globally and explain why",
        hint: {
          explanation: 'By default, width does not include padding and border, making sizing maths awkward. border-box changes the model so width includes padding and border, which is almost always what you want.',
          code: `*, *::before, *::after {
  box-sizing: border-box;
}

/* Now width: 200px really is 200px total */
.card { width: 200px; padding: 20px; }`,
          commonMistake: 'Applying box-sizing: border-box only to some elements causes inconsistent layout — always apply it globally.',
        },
        validation: { type: 'rule-based', rules: ['contains-box-sizing-border-box'] }
      },
      {
        id: "css-02-o2",
        description: "Demonstrate the difference between margin collapse and padding",
        hint: {
          explanation: 'Vertical margin collapse happens when two block elements margins touch — they merge into the larger of the two instead of adding. Padding never collapses.',
          code: `/* These two margins collapse into 24px, not 40px */
.section-a { margin-bottom: 24px; }
.section-b { margin-top: 16px; }

/* Padding never collapses */
.section-a { padding-bottom: 24px; }`,
          commonMistake: 'Margin collapsing only happens with block-level elements in normal flow. Flex/grid children do not collapse.',
        },
        validation: { type: 'rule-based', rules: ['contains-margin-property', 'contains-padding-property'] }
      },
      {
        id: "css-02-o3",
        description: "Build a card component using only box model properties",
        hint: {
          explanation: 'A card built from box model properties uses padding for internal spacing, border for the visual boundary, margin for external spacing, and border-radius for rounded corners.',
          code: `.card {
  padding: 24px;
  border: 1px solid hsl(220 10% 80%);
  border-radius: 8px;
  margin-bottom: 16px;
  max-width: 360px;
}`,
        },
        validation: { type: 'rule-based', rules: ['contains-border-property', 'contains-padding-property', 'contains-margin-property'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 125,
    estimatedTime: "45 min",
  },
  {
    id: "css-03",
    title: "Flexbox Knight",
    description:
      "Harness the one-dimensional power of Flexbox. Build a full navigation bar, a card row, and a vertically centered hero using only flex properties.",
    objectives: [
      {
        id: "css-03-o1",
        description: "Build a responsive navbar with flex and gap",
        hint: {
          explanation: 'display: flex turns an element into a flex container, and its direct children become flex items. gap sets space between items without needing margin hacks.',
          code: `.navbar {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.navbar__logo { margin-right: auto; }`,
          commonMistake: 'gap in flexbox does not add space outside the container — use padding on the container for outer spacing.',
        },
        validation: { type: 'rule-based', rules: ['contains-display-flex', 'contains-gap-property'] }
      },
      {
        id: "css-03-o2",
        description: "Create a card row that wraps gracefully with flex-wrap",
        hint: {
          explanation: 'flex-wrap: wrap allows flex items to flow onto a new line when there is no room, creating a natural responsive row without media queries.',
          code: `.card-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.card { flex: 1 1 280px; }`,
          commonMistake: 'Without a min-width via flex-basis, cards may shrink to nothing before wrapping.',
        },
        validation: { type: 'rule-based', rules: ['contains-flex-wrap'] }
      },
      {
        id: "css-03-o3",
        description: "Center content both horizontally and vertically in a full-height hero",
        hint: {
          explanation: 'Centering with flexbox requires both align-items (cross-axis) and justify-content (main axis) set to center. For a full-height hero, also set min-height: 100vh.',
          code: `.hero {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}`,
          commonMistake: 'justify-content controls the main axis (horizontal by default), align-items controls the cross axis. Swapping them is the most common centering mistake.',
        },
        validation: { type: 'rule-based', rules: ['contains-align-items-center', 'contains-justify-content-center'] }
      },
    ],
    difficulty: "Apprentice",
    xpReward: 225,
    estimatedTime: "1.5 hr",
  },
  {
    id: "css-04",
    title: "Grid Warlord",
    description:
      "Command the two-dimensional grid. Build a magazine-style layout using CSS Grid with named areas, auto-placement, and subgrid.",
    objectives: [
      {
        id: "css-04-o1",
        description: "Define a grid with named template areas",
        hint: {
          explanation: 'grid-template-areas lets you name regions of your grid layout and then assign elements to those names, making the layout intent obvious at a glance.',
          code: `.layout {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar main"
    "footer footer";
  grid-template-columns: 250px 1fr;
}

.header { grid-area: header; }`,
          commonMistake: 'Every row in grid-template-areas must have the same number of named cells — mismatches silently break the layout.',
        },
        validation: { type: 'rule-based', rules: ['contains-display-grid', 'contains-grid-template-areas'] }
      },
      {
        id: "css-04-o2",
        description: "Use minmax(), repeat(), and auto-fill/auto-fit",
        hint: {
          explanation: 'repeat() removes repetitive track definitions, minmax() sets a minimum and maximum track size, and auto-fit creates as many tracks as fit — enabling intrinsic responsive grids with no media queries.',
          code: `.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}`,
          commonMistake: 'auto-fill keeps empty tracks; auto-fit collapses them. Use auto-fit when you want remaining items to fill the space.',
        },
        validation: { type: 'rule-based', rules: ['contains-minmax-function', 'contains-repeat-function', 'contains-auto-fill-or-fit'] }
      },
      {
        id: "css-04-o3",
        description: "Implement subgrid on a card component",
        hint: {
          explanation: 'subgrid propagates the parent grid track definitions to a child element, allowing deeply nested content to align to the top-level grid — useful for cards with varying content lengths.',
          code: `.card-grid { display: grid; grid-template-rows: auto 1fr auto; }
.card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
}`,
          commonMistake: 'Subgrid is available on Chrome 117+, Firefox 71+, Safari 16+. Check caniuse.com and provide a fallback if needed.',
        },
        validation: { type: 'rule-based', rules: ['contains-subgrid'] }
      },
      {
        id: "css-04-o4",
        description: "Build a masonry-inspired layout using grid-row: span",
        hint: {
          explanation: 'grid-row: span N makes an item occupy N row tracks, letting items of different heights fill the grid without absolute positioning.',
          code: `.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }

.tall-item { grid-row: span 2; }
.taller-item { grid-row: span 3; }`,
          commonMistake: 'True CSS masonry (grid-template-rows: masonry) is still experimental — span-based layouts are the production-ready alternative.',
        },
        validation: { type: 'rule-based', rules: ['contains-grid-row-span'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 350,
    estimatedTime: "2.5 hr",
  },
  {
    id: "css-05",
    title: "The Typography Guild",
    description:
      "Beautiful text is the foundation of great UI. Master fluid typography, variable fonts, custom font loading, and multi-axis type scales.",
    objectives: [
      {
        id: "css-05-o1",
        description: "Implement a fluid type scale using clamp()",
        hint: {
          explanation: 'clamp(min, preferred, max) produces a value that scales fluidly with the viewport but never goes below min or above max — perfect for type sizes that resize without breakpoints.',
          code: `h1 { font-size: clamp(1.75rem, 4vw, 3rem); }
p  { font-size: clamp(1rem, 1.5vw, 1.25rem); }`,
          commonMistake: 'Do not use vw alone for font-size — it has no minimum and text becomes unreadably small on narrow screens.',
        },
        validation: { type: 'rule-based', rules: ['contains-clamp-function'] }
      },
      {
        id: "css-05-o2",
        description: "Load a variable font and animate its weight/width axis",
        hint: {
          explanation: 'Variable fonts use a single file with axes (weight, width, slant) that you can animate with font-variation-settings, drastically reducing HTTP requests vs loading multiple font weights.',
          code: `@font-face {
  font-family: "MyVariable";
  src: url("font.woff2") format("woff2-variations");
  font-weight: 100 900;
}
.title {
  font-variation-settings: "wght" 300;
  transition: font-variation-settings 0.3s;
}
.title:hover { font-variation-settings: "wght" 800; }`,
          commonMistake: 'font-variation-settings axes are case-sensitive — "wght" is correct, "WGHT" will be ignored.',
        },
        validation: { type: 'rule-based', rules: ['contains-font-face-rule', 'contains-font-variation-settings'] }
      },
      {
        id: "css-05-o3",
        description: "Set optimal line-height, letter-spacing, and measure (ch unit) for readability",
        hint: {
          explanation: 'Readability targets: line-height 1.5-1.7 for body text, letter-spacing slightly loosened for headings, and measure limited to 60-75 characters using the ch unit.',
          code: `body {
  font-size: 1rem;
  line-height: 1.6;
  max-width: 70ch;
}
h1 {
  letter-spacing: -0.02em;
  line-height: 1.2;
}`,
          commonMistake: 'Line-height should be unitless (1.6) not a px or rem value so it scales proportionally with the font size.',
        },
        validation: { type: 'rule-based', rules: ['contains-line-height-property', 'contains-letter-spacing-property', 'contains-ch-unit'] }
      },
    ],
    difficulty: "Apprentice",
    xpReward: 250,
    estimatedTime: "2 hr",
  },
  {
    id: "css-06",
    title: "The Animation Alchemist",
    description:
      "Bring interfaces to life. Build smooth, performant animations using CSS transitions and @keyframes, respecting prefers-reduced-motion.",
    objectives: [
      {
        id: "css-06-o1",
        description: "Create a multi-step @keyframes animation with easing and delay",
        hint: {
          explanation: '@keyframes defines named animation steps. animation-timing-function controls easing; animation-delay staggers the start. Multiple steps let you sequence complex movements.',
          code: `@keyframes slideIn {
  0%   { transform: translateY(-20px); opacity: 0; }
  60%  { transform: translateY(4px); }
  100% { transform: translateY(0); opacity: 1; }
}
.banner {
  animation: slideIn 0.5s ease 0.2s both;
}`,
          commonMistake: 'Forgetting animation-fill-mode: both means the element jumps back to its pre-animation state at the start and end.',
        },
        validation: { type: 'rule-based', rules: ['contains-keyframes-rule', 'contains-animation-timing-function', 'contains-animation-delay'] }
      },
      {
        id: "css-06-o2",
        description: "Build a hover card that lifts and reveals content with transitions",
        hint: {
          explanation: 'transition: property duration easing causes changes to a CSS property to animate rather than snap. Apply it to the default state, not the :hover state, so the reverse transition also animates.',
          code: `.card {
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px hsl(0 0% 0% / 0.15);
}`,
          commonMistake: 'Putting transition only on :hover means the mouse-out snap is instant — always put transition on the base element.',
        },
        validation: { type: 'rule-based', rules: ['contains-transition-property', 'contains-hover-selector'] }
      },
      {
        id: "css-06-o3",
        description: "Wrap all animations in a @media (prefers-reduced-motion: no-preference) guard",
        hint: {
          explanation: 'prefers-reduced-motion: no-preference means the user has NOT requested reduced motion, so it is safe to animate. Wrapping animations in this guard respects users who experience motion sickness.',
          code: `@media (prefers-reduced-motion: no-preference) {
  .card { transition: transform 0.25s ease; }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
}`,
          commonMistake: 'The media query is no-preference (animate freely), not reduce — the logic is opt-in, not opt-out.',
        },
        validation: { type: 'rule-based', rules: ['contains-prefers-reduced-motion-media'] }
      },
      {
        id: "css-06-o4",
        description: "Animate only transform and opacity to stay on the compositor thread",
        hint: {
          explanation: 'transform and opacity are handled by the GPU compositor, meaning they animate without triggering layout or paint. Animating top, width, or background-color forces expensive reflows.',
          code: `.modal {
  /* Good: compositor-only */
  transition: transform 0.3s ease, opacity 0.3s ease;
}
/* Avoid animating: width, height, top, left, padding, background-color */`,
          commonMistake: 'will-change: transform hints to the browser to promote the element to its own layer before animation starts, reducing jank.',
        },
        validation: { type: 'rule-based', rules: ['contains-transform-animation', 'contains-opacity-animation'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 375,
    estimatedTime: "3 hr",
  },
  {
    id: "css-07",
    title: "The Responsive Ranger",
    description:
      "Build a layout that looks great from 320px to 1920px. Use container queries, fluid spacing, and modern responsive patterns instead of fixed breakpoints.",
    objectives: [
      {
        id: "css-07-o1",
        description: "Convert a fixed layout to use fluid spacing with clamp() and gap",
        hint: {
          explanation: 'clamp() on spacing properties creates fluid spacing that grows with the viewport without needing breakpoints. Combine with gap in grid/flex for effortless responsive layouts.',
          code: `.section { padding: clamp(2rem, 5vw, 6rem); }
.grid    { gap: clamp(1rem, 3vw, 2rem); }`,
        },
        validation: { type: 'rule-based', rules: ['contains-clamp-function', 'contains-gap-property'] }
      },
      {
        id: "css-07-o2",
        description: "Implement container queries on at least two components",
        hint: {
          explanation: 'Container queries respond to an element\'s own size via container-type, not the viewport. This lets components be truly reusable — they adapt based on where they are placed, not the screen size.',
          code: `.card-wrapper {
  container-type: inline-size;
  container-name: card;
}
@container card (min-width: 400px) {
  .card { flex-direction: row; }
}`,
          commonMistake: 'You must set container-type on the parent — you cannot query the element\'s own size from within itself.',
        },
        validation: { type: 'rule-based', rules: ['contains-container-query', 'contains-container-type'] }
      },
      {
        id: "css-07-o3",
        description: "Use the :has() selector to create layout variants based on content",
        hint: {
          explanation: ':has() is a relational selector that checks if an element contains a specific descendant. It allows parent-state styling that was previously impossible in pure CSS.',
          code: `/* Card with an image gets different padding */
.card:has(img) { padding-top: 0; }

/* Nav with open dropdown gets overlay */
nav:has(.dropdown[open]) + .overlay { display: block; }`,
          commonMistake: ':has() is not fully supported in Firefox below v121 — check caniuse.com before using it in production.',
        },
        validation: { type: 'rule-based', rules: ['contains-has-selector'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 400,
    estimatedTime: "3 hr",
  },
  {
    id: "css-08",
    title: "The Custom Property Enchanter",
    description:
      "CSS custom properties are the backbone of scalable design systems. Build a full token architecture with scoped variables and runtime theming.",
    objectives: [
      {
        id: "css-08-o1",
        description: "Create a 3-tier token system: primitives → semantics → components",
        hint: {
          explanation: 'A 3-tier token system separates raw values (primitives), their meaning (semantics), and their usage (components). Changing a primitive cascades through semantics and components automatically.',
          code: `/* Primitives */
:root { --blue-500: hsl(220 90% 56%); }

/* Semantics */
:root { --color-action: var(--blue-500); }

/* Component */
.button { background: var(--color-action); }`,
          commonMistake: 'Skipping the semantic layer means component tokens reference primitives directly, making theme changes require updating every component.',
        },
        validation: { type: 'rule-based', rules: ['contains-css-custom-properties', 'contains-root-selector'] }
      },
      {
        id: "css-08-o2",
        description: "Use @property to register a typed custom property with animation support",
        hint: {
          explanation: '@property registers a custom property with a type, making it animatable and preventing invalid values from cascading. Without it, the browser treats custom properties as strings and cannot interpolate them.',
          code: `@property --progress {
  syntax: "<number>";
  inherits: false;
  initial-value: 0;
}
.bar {
  --progress: 0;
  width: calc(var(--progress) * 1%);
  transition: --progress 0.5s;
}`,
          commonMistake: '@property is only supported in Chromium browsers as of early 2024 — Firefox and Safari support is landing but check caniuse.',
        },
        validation: { type: 'rule-based', rules: ['contains-property-rule', 'contains-inherits-descriptor', 'contains-initial-value-descriptor'] }
      },
      {
        id: "css-08-o3",
        description: "Scope component-level variables to avoid leakage",
        hint: {
          explanation: 'Custom properties inherit by default, meaning a --color set on a parent affects all children. Scoping them to a component selector limits their reach and prevents unintended overrides.',
          code: `.card {
  --card-bg: white;
  --card-radius: 8px;
  background: var(--card-bg);
  border-radius: var(--card-radius);
}
.card--dark { --card-bg: hsl(220 10% 15%); }`,
          commonMistake: 'If you must override a scoped variable from outside the component, re-declare it at the right specificity level.',
        },
        validation: { type: 'rule-based', rules: ['contains-scoped-css-custom-properties'] }
      },
    ],
    difficulty: "Expert",
    xpReward: 500,
    estimatedTime: "4 hr",
  },
  {
    id: "css-09",
    title: "The Scroll Enchanter",
    description:
      "Scroll-driven animations are the future. Build a sticky header, a parallax section, and a progress bar using native scroll-timeline with no JavaScript.",
    objectives: [
      {
        id: "css-09-o1",
        description: "Build a scroll progress indicator using animation-timeline: scroll()",
        hint: {
          explanation: 'animation-timeline: scroll() links an animation\'s progress to the page scroll position. Set animation-range to control at which scroll percentages the animation starts and ends.',
          code: `.progress-bar {
  position: fixed;
  top: 0; left: 0; height: 4px;
  transform-origin: left;
  animation: grow linear;
  animation-timeline: scroll();
}
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }`,
          commonMistake: 'animation-fill-mode does not apply to scroll-driven animations — the state is always determined by the scroll position.',
        },
        validation: { type: 'rule-based', rules: ['contains-animation-timeline-scroll'] }
      },
      {
        id: "css-09-o2",
        description: "Create a parallax hero using view-timeline and animation-range",
        hint: {
          explanation: 'view-timeline tracks an element\'s visibility within its scroll container. animation-range: entry exit means the animation runs as the element enters and exits the viewport.',
          code: `.hero {
  animation: parallax linear;
  animation-timeline: view();
  animation-range: entry exit;
}
@keyframes parallax {
  from { transform: translateY(-10%); }
  to   { transform: translateY(10%); }
}`,
          commonMistake: 'Scroll-driven animations have limited browser support before 2024 — add a @supports check for progressive enhancement.',
        },
        validation: { type: 'rule-based', rules: ['contains-view-timeline', 'contains-animation-range'] }
      },
      {
        id: "css-09-o3",
        description: "Implement a sticky header that shrinks on scroll using scroll-driven animations",
        hint: {
          explanation: 'position: sticky keeps the header in the viewport once the user scrolls past it. Combining it with a scroll-driven animation lets you shrink the header as a separate visual effect.',
          code: `.header {
  position: sticky;
  top: 0;
  animation: shrink linear;
  animation-timeline: scroll();
  animation-range: 0 200px;
}
@keyframes shrink {
  from { padding: 2rem; }
  to   { padding: 0.5rem; }
}`,
          commonMistake: 'position: sticky only works if no parent has overflow: hidden — that is the most common reason it appears broken.',
        },
        validation: { type: 'rule-based', rules: ['contains-position-sticky', 'contains-animation-timeline-scroll'] }
      },
    ],
    difficulty: "Expert",
    xpReward: 550,
    estimatedTime: "4 hr",
  },
  {
    id: "css-boss",
    title: "⚔️ BOSS: The Grand Design System",
    description:
      "Build a production-grade CSS design system from the ground up. Token architecture, full component library, dark mode, fluid responsive layouts, and animations — all in pure CSS. No frameworks allowed.",
    objectives: [
      {
        id: "css-boss-o1",
        description: "Define a complete design token system with primitives, semantics, and component tokens",
        hint: {
          explanation: 'A complete token system has three layers: primitive tokens (raw values), semantic tokens (meaning), and component tokens (usage). Build them all on :root first.',
          code: `:root {
  --blue-500: hsl(220 90% 56%);
  --color-primary: var(--blue-500);
  --button-bg: var(--color-primary);
}`,
        },
        validation: { type: 'rule-based', rules: ['contains-root-selector', 'contains-css-custom-properties'] }
      },
      {
        id: "css-boss-o2",
        description: "Implement 10 reusable components: button, card, badge, input, modal, tooltip, alert, avatar, skeleton, and navbar",
        hint: {
          explanation: 'Build each component in its own CSS block with scoped custom properties. Start with the smallest (badge, avatar) and compose them into larger ones (card, modal).',
          code: `.button {
  --btn-bg: var(--color-primary);
  background: var(--btn-bg);
  padding: 0.5em 1.25em;
  border-radius: 0.375rem;
  border: none;
  cursor: pointer;
}
.button--secondary { --btn-bg: transparent; }`,
        },
        validation: { type: 'manual' }
      },
      {
        id: "css-boss-o3",
        description: "Build a fully responsive 3-column dashboard layout with CSS Grid and container queries",
        hint: {
          explanation: 'A 3-column dashboard uses grid-template-areas to name regions and container queries so each region adapts to its own width.',
          code: `.dashboard {
  display: grid;
  grid-template-areas: "sidebar main panel";
  grid-template-columns: 240px 1fr 320px;
  gap: 1rem;
}
@media (width < 900px) {
  .dashboard {
    grid-template-areas: "main" "sidebar";
    grid-template-columns: 1fr;
  }
}`,
        },
        validation: { type: 'rule-based', rules: ['contains-display-grid', 'contains-container-query'] }
      },
      {
        id: "css-boss-o4",
        description: "Support light/dark themes and honour prefers-color-scheme",
        hint: {
          explanation: 'Toggle themes using data attributes on <html> combined with prefers-color-scheme for the automatic fallback. color-scheme: light dark ensures native elements also switch.',
          code: `:root { color-scheme: light dark; --bg: white; --text: black; }
@media (prefers-color-scheme: dark) { :root { --bg: #0f0f0f; --text: #e0e0e0; } }
[data-theme="dark"] { --bg: #0f0f0f; --text: #e0e0e0; }`,
        },
        validation: { type: 'rule-based', rules: ['contains-prefers-color-scheme-media', 'contains-color-scheme-property'] }
      },
      {
        id: "css-boss-o5",
        description: "Add meaningful scroll-driven and keyframe animations respecting reduced-motion",
        hint: {
          explanation: 'Wrap all @keyframes and animation properties in @media (prefers-reduced-motion: no-preference). Add scroll-timeline animations as progressive enhancement with @supports.',
          code: `@media (prefers-reduced-motion: no-preference) {
  .hero { animation: fadeIn 0.5s ease both; }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
}`,
        },
        validation: { type: 'rule-based', rules: ['contains-keyframes-rule', 'contains-animation-timeline-scroll', 'contains-prefers-reduced-motion-media'] }
      },
      {
        id: "css-boss-o6",
        description: "Score 95+ on a Lighthouse Performance audit with no layout shift (CLS < 0.1)",
        hint: {
          explanation: 'A Lighthouse score of 95+ requires fast TTFB, minimal render-blocking resources, optimised images, and low CLS. Use the Performance panel in Chrome DevTools to identify bottlenecks.',
          code: `/* Prevent CLS by reserving image space */
img { width: 800px; height: 400px; }

/* Check CLS in DevTools:
   Performance tab -> record -> look for Layout Shift events */`,
          commonMistake: 'CLS above 0.1 is usually caused by images without explicit dimensions or content injected above existing content.',
        },
        validation: { type: 'manual' }
      },
    ],
    difficulty: "Boss",
    xpReward: 1200,
    estimatedTime: "8 hr",
    isBossQuest: true,
  },
];

// ─────────────────────────────────────────────
// JAVASCRIPT QUESTS
// ─────────────────────────────────────────────

const javascriptQuests: Quest[] = [
  {
    id: "js-01",
    title: "Variables & Vital Signs",
    description:
      "Start your JavaScript journey by understanding how data is stored and mutated. Master the differences between var, let, and const and why it matters.",
    objectives: [
      {
        id: "js-01-o1",
        description: "Explain and demonstrate hoisting with var vs let",
        hint: {
          explanation: 'var declarations are hoisted to the top of their function and initialised as undefined, so you can reference them before they are declared. let is hoisted but not initialised (TDZ), so accessing it early throws.',
          code: `console.log(a); // undefined (hoisted)
var a = 1;

console.log(b); // ReferenceError (TDZ)
let b = 2;`,
          commonMistake: 'Hoisting moves the declaration, not the assignment. var a = 5 splits into var a (hoisted, = undefined) and a = 5 (stays in place).',
        },
        validation: { type: 'rule-based', rules: ['contains-var-declaration', 'contains-let-declaration'] }
      },
      {
        id: "js-01-o2",
        description: "Show the temporal dead zone (TDZ) with let and const",
        hint: {
          explanation: 'The Temporal Dead Zone is the period between the start of a block and the let/const declaration. Accessing the variable in this zone throws a ReferenceError.',
          code: `{
  // TDZ starts here
  console.log(x); // ReferenceError!
  let x = 10;     // TDZ ends here
}`,
          commonMistake: 'The TDZ exists to catch bugs. If you see a TDZ error, you have accessed a variable before you intended to declare it.',
        },
        validation: { type: 'rule-based', rules: ['contains-let-declaration', 'contains-const-declaration'] }
      },
      {
        id: "js-01-o3",
        description: "Write 5 examples demonstrating block scope",
        hint: {
          explanation: 'Block scope means a let or const variable is only accessible within the {} block it is declared in. This includes if/else, for, while blocks, and plain {} blocks.',
          code: `if (true) {
  let blockVar = "only here";
  const alsoBlock = 42;
}
console.log(blockVar); // ReferenceError

for (let i = 0; i < 3; i++) {
  // Each iteration has its own i
}`,
          commonMistake: 'var ignores block scope entirely — it leaks out of if/for blocks into the enclosing function. This is why let/const are preferred.',
        },
        validation: { type: 'rule-based', rules: ['contains-block-scope', 'contains-min-5-let-or-const'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 100,
    estimatedTime: "30 min",
  },
  {
    id: "js-02",
    title: "The DOM Whisperer",
    description:
      "Learn to read and rewrite the live document. Query elements, modify content, toggle classes, and respond to user events without any library.",
    objectives: [
      {
        id: "js-02-o1",
        description: "Use querySelector and querySelectorAll to find elements",
        hint: {
          explanation: 'querySelector returns the first matching element (or null); querySelectorAll returns a static NodeList of all matches. Both accept any valid CSS selector string.',
          code: `const title = document.querySelector("h1");
const buttons = document.querySelectorAll(".btn");

buttons.forEach(btn => btn.classList.add("active"));`,
          commonMistake: 'querySelectorAll returns a static NodeList — mutations to the DOM after the call are not reflected in it.',
        },
        validation: { type: 'rule-based', rules: ['contains-queryselector', 'contains-queryselectorall'] }
      },
      {
        id: "js-02-o2",
        description: "Modify textContent, innerHTML, and dataset attributes dynamically",
        hint: {
          explanation: 'textContent sets plain text (XSS-safe). innerHTML parses HTML — use only with trusted content. dataset accesses data-* attributes as a DOMStringMap.',
          code: `card.textContent = "Safe text";
card.innerHTML = "<strong>Bold</strong>"; // trusted only

// <div data-user-id="42">
console.log(card.dataset.userId); // "42"`,
          commonMistake: 'Never use innerHTML with user-supplied strings — it enables XSS attacks. Use textContent or sanitize first.',
        },
        validation: { type: 'rule-based', rules: ['contains-textcontent', 'contains-innerhtml', 'contains-dataset'] }
      },
      {
        id: "js-02-o3",
        description: "Build a click counter with addEventListener",
        hint: {
          explanation: 'addEventListener attaches an event handler without overwriting existing handlers. Pass the event type as a string and a callback that receives the event object.',
          code: `let count = 0;
const btn = document.querySelector("#counter");
btn.addEventListener("click", () => {
  count++;
  document.querySelector("#display").textContent = count;
});`,
          commonMistake: 'Using onclick = fn overwrites any previously set handler. addEventListener is always preferable.',
        },
        validation: { type: 'rule-based', rules: ['contains-addeventlistener-click'] }
      },
      {
        id: "js-02-o4",
        description: "Toggle a CSS class to show/hide a dropdown menu",
        hint: {
          explanation: 'classList.toggle(className) adds the class if absent, removes it if present. Pair it with a CSS rule that shows/hides the menu when the class is active.',
          code: `const btn = document.querySelector("#menu-btn");
const menu = document.querySelector("#dropdown");
btn.addEventListener("click", () => {
  menu.classList.toggle("is-open");
  btn.setAttribute("aria-expanded",
    menu.classList.contains("is-open"));
});`,
          commonMistake: 'Remember to update aria-expanded alongside the class toggle so screen reader users know the menu state.',
        },
        validation: { type: 'rule-based', rules: ['contains-classlist-toggle'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 175,
    estimatedTime: "1.5 hr",
  },
  {
    id: "js-03",
    title: "The Array Ranger",
    description:
      "Arrays are the workhorses of JavaScript data manipulation. Master the functional triad — map, filter, reduce — plus modern flat and flatMap.",
    objectives: [
      {
        id: "js-03-o1",
        description: "Transform an array of user objects using map",
        hint: {
          explanation: 'Array.map() creates a new array by applying a transformation function to every element. It never mutates the original array and always returns the same number of elements.',
          code: `const users = [{ id: 1, name: "Alice" }, { id: 2, name: "Bob" }];

const names = users.map(u => u.name); // ["Alice", "Bob"]
const greetings = users.map(u => ({ ...u, greeting: \`Hi \${u.name}!\` }));`,
          commonMistake: 'map must return a value from its callback — forgetting return produces an array of undefined.',
        },
        validation: { type: 'rule-based', rules: ['contains-array-map'] }
      },
      {
        id: "js-03-o2",
        description: "Filter a product list by price and category",
        hint: {
          explanation: 'Array.filter() returns a new array containing only elements for which the callback returns a truthy value. The result can be empty but is always an array.',
          code: `const products = [
  { name: "Shirt", price: 25, category: "clothing" },
  { name: "Phone", price: 800, category: "electronics" },
];

const affordable = products.filter(p => p.price < 100);
const clothing = products.filter(p => p.category === "clothing");`,
          commonMistake: 'filter does not modify the original array — if you are not getting results, log the callback return value to verify your predicate.',
        },
        validation: { type: 'rule-based', rules: ['contains-array-filter'] }
      },
      {
        id: "js-03-o3",
        description: "Reduce a shopping cart array to a total price",
        hint: {
          explanation: 'Array.reduce() folds an array into a single value by applying an accumulator function. The second argument is the initial accumulator value — always provide it.',
          code: `const cart = [
  { name: "Book", price: 12, qty: 2 },
  { name: "Pen", price: 3, qty: 5 },
];

const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
// 12*2 + 3*5 = 39`,
          commonMistake: 'Omitting the initial value causes reduce to use the first element as the accumulator, which almost always produces wrong results for complex objects.',
        },
        validation: { type: 'rule-based', rules: ['contains-array-reduce'] }
      },
      {
        id: "js-03-o4",
        description: "Flatten a nested array of categories using flatMap",
        hint: {
          explanation: 'flatMap() maps each element and then flattens the result by one level. It is equivalent to .map().flat(1) but more efficient. Use it when your map function returns an array.',
          code: `const categories = [
  { name: "Clothing", tags: ["shirt", "pants"] },
  { name: "Tech", tags: ["phone", "tablet"] },
];

const allTags = categories.flatMap(c => c.tags);
// ["shirt", "pants", "phone", "tablet"]`,
          commonMistake: 'flatMap only flattens one level deep — use .map().flat(Infinity) for deeply nested arrays.',
        },
        validation: { type: 'rule-based', rules: ['contains-array-flatmap'] }
      },
    ],
    difficulty: "Apprentice",
    xpReward: 225,
    estimatedTime: "2 hr",
  },
  {
    id: "js-04",
    title: "Async Awakening",
    description:
      "Tame the event loop and master asynchronous JavaScript. Fetch data from an API using Promises, async/await, and handle errors gracefully.",
    objectives: [
      {
        id: "js-04-o1",
        description: "Fetch a public API with fetch() and display data in the DOM",
        hint: {
          explanation: 'fetch() returns a Promise that resolves to a Response object. You must call .json() (which also returns a Promise) to extract the body.',
          code: `fetch('/api/users')
  .then(res => {
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return res.json();
  })
  .then(data => console.log(data));`,
          commonMistake: 'fetch() only rejects on network failure — a 404 or 500 response still resolves. Always check res.ok before calling .json().',
        },
        validation: { type: 'rule-based', rules: ['contains-fetch-call'] }
      },
      {
        id: "js-04-o2",
        description: "Rewrite the same call using async/await with try/catch",
        hint: {
          explanation: 'async/await lets you write asynchronous code that reads like synchronous code. await pauses execution until the Promise settles; wrap it in try/catch to handle rejections.',
          code: `async function loadUser(id) {
  try {
    const res = await fetch(\`/api/users/\${id}\`);
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return await res.json();
  } catch (err) {
    console.error("Failed:", err.message);
  }
}`,
          commonMistake: 'You can only use await inside an async function. Top-level await works in ES modules but not in classic scripts.',
        },
        validation: { type: 'rule-based', rules: ['contains-async-function', 'contains-await-keyword', 'contains-try-catch'] }
      },
      {
        id: "js-04-o3",
        description: "Use Promise.all to fetch 3 endpoints simultaneously",
        hint: {
          explanation: 'Promise.all takes an array of Promises and resolves when all of them resolve, returning an array of results in the same order. If any one rejects, the whole Promise rejects.',
          code: `async function loadDashboard() {
  const [users, posts, stats] = await Promise.all([
    fetch("/api/users").then(r => r.json()),
    fetch("/api/posts").then(r => r.json()),
    fetch("/api/stats").then(r => r.json()),
  ]);
}`,
          commonMistake: 'If any request can fail independently and you want partial results, use Promise.allSettled instead.',
        },
        validation: { type: 'rule-based', rules: ['contains-promise-all'] }
      },
      {
        id: "js-04-o4",
        description: "Show loading and error states in the UI",
        hint: {
          explanation: 'Showing loading and error states means updating the UI before the request starts, resetting on success, and displaying an error message on failure.',
          code: `async function load() {
  statusEl.textContent = "Loading...";
  try {
    const data = await fetchData();
    render(data);
    statusEl.textContent = "";
  } catch {
    statusEl.textContent = "Something went wrong. Please try again.";
  }
}`,
          commonMistake: 'Forgetting to clear the loading state on success leaves the spinner visible after data loads.',
        },
        validation: { type: 'rule-based', rules: ['contains-loading-state-handling', 'contains-error-state-handling'] }
      },
    ],
    difficulty: "Apprentice",
    xpReward: 300,
    estimatedTime: "2.5 hr",
  },
  {
    id: "js-05",
    title: "Closure Keep",
    description:
      "Closures are JavaScript's superpower. Build a function factory, a private counter module, and a memoization utility to prove your mastery.",
    objectives: [
      {
        id: "js-05-o1",
        description: "Write a makeCounter factory that returns increment, decrement, and reset functions",
        hint: {
          explanation: 'A closure is a function that retains access to variables from its outer scope even after that scope has finished executing. Factory functions return objects of inner functions that all close over the same private variable.',
          code: `function makeCounter(initial = 0) {
  let count = initial;
  return {
    increment: () => ++count,
    decrement: () => --count,
    reset: () => { count = initial; },
    value: () => count,
  };
}
const c = makeCounter(10);
c.increment(); // 11`,
          commonMistake: 'count is private — there is no way to modify it except through the returned methods. This is intentional.',
        },
        validation: { type: 'rule-based', rules: ['contains-function-returning-object', 'contains-closure-pattern'] }
      },
      {
        id: "js-05-o2",
        description: "Build a memoize(fn) utility that caches previous results",
        hint: {
          explanation: 'Memoization caches the result of expensive function calls indexed by their arguments. On subsequent calls with the same inputs, it returns the cached value instead of recomputing.',
          code: `function memoize(fn) {
  const cache = new Map();
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}`,
          commonMistake: 'JSON.stringify-based keys break for non-serialisable arguments like functions or circular references.',
        },
        validation: { type: 'rule-based', rules: ['contains-memoize-function'] }
      },
      {
        id: "js-05-o3",
        description: "Implement a private state module using the IIFE pattern",
        hint: {
          explanation: 'An IIFE (Immediately Invoked Function Expression) creates a private scope that runs once. The module pattern uses this to expose only a public API while keeping internal state hidden.',
          code: `const counterModule = (() => {
  let _count = 0; // private
  return {
    increment() { _count++; },
    get value() { return _count; },
  };
})();

counterModule.increment();
console.log(counterModule.value); // 1
console.log(counterModule._count); // undefined`,
          commonMistake: 'With ES modules, you rarely need IIFEs for encapsulation — each module file is already its own scope.',
        },
        validation: { type: 'rule-based', rules: ['contains-iife-pattern'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 350,
    estimatedTime: "3 hr",
  },
  {
    id: "js-06",
    title: "The Event Delegation Dojo",
    description:
      "Stop attaching listeners to every element. Use event delegation to handle dynamic lists efficiently, and understand event propagation fully.",
    objectives: [
      {
        id: "js-06-o1",
        description: "Build a dynamic todo list managed by a single event listener on the parent",
        hint: {
          explanation: 'Instead of attaching a listener to every list item, attach one listener to the parent and use event.target to identify which child was clicked. This also works for dynamically added items.',
          code: `const list = document.querySelector("#todo-list");
list.addEventListener("click", (e) => {
  const item = e.target.closest("li");
  if (!item) return;
  item.classList.toggle("done");
});`,
          commonMistake: 'Without the closest() check, clicking on a child element inside <li> (like a <span>) makes e.target the <span>, not the <li>.',
        },
        validation: { type: 'rule-based', rules: ['contains-addeventlistener-on-parent', 'contains-event-target-check'] }
      },
      {
        id: "js-06-o2",
        description: "Demonstrate stopPropagation vs preventDefault with examples",
        hint: {
          explanation: 'stopPropagation prevents the event from bubbling up to parent listeners. preventDefault stops the browser default action (like following a link or submitting a form). They are independent and often confused.',
          code: `form.addEventListener("submit", (e) => {
  e.preventDefault();
  handleSubmit();
});

modal.addEventListener("click", (e) => {
  e.stopPropagation();
});`,
          commonMistake: 'Calling the wrong one leads to subtle, hard-to-debug bugs — stopPropagation and preventDefault do completely different things.',
        },
        validation: { type: 'rule-based', rules: ['contains-stoppropagation', 'contains-preventdefault'] }
      },
      {
        id: "js-06-o3",
        description: "Use event.target and closest() to handle nested element clicks",
        hint: {
          explanation: 'event.target is the exact element that was clicked; element.closest(selector) walks up the DOM tree and returns the nearest ancestor matching the selector (or null).',
          code: `list.addEventListener("click", (e) => {
  const item = e.target.closest(".item");
  if (!item) return;
  const id = item.dataset.id;
  deleteItem(id);
});`,
          commonMistake: 'closest() searches upward including the element itself — do not confuse it with querySelector which searches downward.',
        },
        validation: { type: 'rule-based', rules: ['contains-event-target', 'contains-closest-method'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 325,
    estimatedTime: "2.5 hr",
  },
  {
    id: "js-07",
    title: "The Module Architect",
    description:
      "Organize code at scale using ES Modules. Build a small app split into multiple modules with named/default exports, barrel files, and dynamic imports.",
    objectives: [
      {
        id: "js-07-o1",
        description: "Split a monolithic script into at least 5 ES modules",
        hint: {
          explanation: 'ES modules use export to expose values and import to consume them. Each file is its own scope — nothing leaks to the global namespace.',
          code: `// math.js
export function add(a, b) { return a + b; }
export const PI = 3.14159;

// app.js
import { add, PI } from "./math.js";`,
          commonMistake: 'Named imports must use the exact exported name (or alias with as). Default imports can use any name.',
        },
        validation: { type: 'rule-based', rules: ['contains-export-keyword', 'contains-import-keyword'] }
      },
      {
        id: "js-07-o2",
        description: "Create a barrel index.js to re-export public API",
        hint: {
          explanation: 'A barrel file (index.js) re-exports from multiple modules, giving consumers a single import path. This simplifies refactoring because internal file structure can change without updating every import site.',
          code: `// utils/index.js
export { formatDate } from "./date.js";
export { slugify } from "./string.js";
export { debounce } from "./debounce.js";

// consumer
import { formatDate, debounce } from "./utils";`,
          commonMistake: 'Over-exporting in barrels can harm tree-shaking — only re-export what the outside world needs.',
        },
        validation: { type: 'rule-based', rules: ['contains-export-from'] }
      },
      {
        id: "js-07-o3",
        description: "Use dynamic import() to lazy-load a heavy module on user action",
        hint: {
          explanation: 'Dynamic import() returns a Promise that resolves to the module when loaded. Use it to split code into chunks that only load when needed, improving initial page load time.',
          code: `document.querySelector("#load-chart").addEventListener("click", async () => {
  const { renderChart } = await import("./chart.js");
  renderChart(data);
});`,
          commonMistake: 'Dynamic imports introduce a loading delay — show a spinner or skeleton while the module loads to avoid a dead UI.',
        },
        validation: { type: 'rule-based', rules: ['contains-dynamic-import'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 375,
    estimatedTime: "3 hr",
  },
  {
    id: "js-08",
    title: "The Performance Paladin",
    description:
      "Make JavaScript fast. Implement debounce, throttle, virtual scrolling, and use the Performance API to measure your improvements.",
    objectives: [
      {
        id: "js-08-o1",
        description: "Implement debounce from scratch and apply it to a search input",
        hint: {
          explanation: 'Debounce delays execution until a pause occurs. After each call it resets the timer — only the final call after the user stops typing actually runs, perfect for search inputs.',
          code: `function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

const search = debounce(fetchResults, 300);`,
          commonMistake: 'Debounce delays all calls until the user pauses. For events that must run periodically like scroll, use throttle instead.',
        },
        validation: { type: 'rule-based', rules: ['contains-debounce-function'] }
      },
      {
        id: "js-08-o2",
        description: "Implement throttle and apply it to a scroll event handler",
        hint: {
          explanation: 'Throttle limits how often a function can run — it fires immediately on the first call then ignores calls until the wait period expires. Good for scroll and resize handlers.',
          code: `function throttle(fn, limit) {
  let lastCall = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

window.addEventListener("scroll", throttle(updateNav, 100));`,
          commonMistake: 'requestAnimationFrame is often a better throttle for visual updates — it runs at exactly 60fps in sync with the display.',
        },
        validation: { type: 'rule-based', rules: ['contains-throttle-function'] }
      },
      {
        id: "js-08-o3",
        description: "Build a virtual list that renders only visible rows from a 10,000-item array",
        hint: {
          explanation: 'Virtual scrolling renders only the rows currently in the viewport, keeping the DOM small even with thousands of items. Calculate which rows are visible from scrollTop and item height, then render only those.',
          code: `const ITEM_HEIGHT = 48;
const VISIBLE_COUNT = Math.ceil(container.clientHeight / ITEM_HEIGHT);

container.addEventListener("scroll", () => {
  const startIdx = Math.floor(container.scrollTop / ITEM_HEIGHT);
  renderItems(data.slice(startIdx, startIdx + VISIBLE_COUNT + 2));
});`,
          commonMistake: 'The total container height must equal ITEM_HEIGHT * data.length using a spacer element — otherwise the scrollbar length is wrong.',
        },
        validation: { type: 'rule-based', rules: ['contains-virtual-scroll-pattern'] }
      },
      {
        id: "js-08-o4",
        description: "Use performance.mark() and measure() to benchmark before and after",
        hint: {
          explanation: 'performance.mark() stamps a named timestamp in the performance timeline. performance.measure() calculates the duration between two marks for inspection in DevTools.',
          code: `performance.mark("sort-start");
myExpensiveSort(data);
performance.mark("sort-end");
performance.measure("sort-duration", "sort-start", "sort-end");
const [entry] = performance.getEntriesByName("sort-duration");
console.log(\`Sort took \${entry.duration.toFixed(2)}ms\`);`,
          commonMistake: 'performance.now() gives a single timestamp but no named timeline entry. Use marks and measures to see results in the Performance panel.',
        },
        validation: { type: 'rule-based', rules: ['contains-performance-mark', 'contains-performance-measure'] }
      },
    ],
    difficulty: "Expert",
    xpReward: 500,
    estimatedTime: "4 hr",
  },
  {
    id: "js-09",
    title: "Web APIs Arcane Arsenal",
    description:
      "Browser APIs unlock native device power. Build features using Intersection Observer, Web Storage, the Clipboard API, and Web Workers.",
    objectives: [
      {
        id: "js-09-o1",
        description: "Use IntersectionObserver to trigger lazy image loading",
        hint: {
          explanation: 'IntersectionObserver fires a callback when a target element enters or leaves the viewport. Set the src only when the image becomes visible to defer loading.',
          code: `const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.src = entry.target.dataset.src;
      observer.unobserve(entry.target);
    }
  });
});
document.querySelectorAll("img[data-src]").forEach(img => observer.observe(img));`,
          commonMistake: 'Unobserve the element after loading its image — otherwise the observer keeps firing on every intersection change.',
        },
        validation: { type: 'rule-based', rules: ['contains-intersection-observer'] }
      },
      {
        id: "js-09-o2",
        description: "Build a persistent notes app using localStorage with JSON serialization",
        hint: {
          explanation: 'localStorage stores strings persistently across page refreshes and browser sessions. Use JSON.stringify to save objects and JSON.parse to retrieve them.',
          code: `// Save
localStorage.setItem("notes", JSON.stringify(notes));

// Load
const saved = localStorage.getItem("notes");
const notes = saved ? JSON.parse(saved) : [];`,
          commonMistake: 'localStorage is synchronous and blocks the main thread — do not store large amounts of data or read/write on every keystroke.',
        },
        validation: { type: 'rule-based', rules: ['contains-localstorage-setitem', 'contains-json-stringify', 'contains-json-parse'] }
      },
      {
        id: "js-09-o3",
        description: "Implement a 'Copy to clipboard' button using the Clipboard API",
        hint: {
          explanation: 'The Clipboard API is asynchronous and requires user interaction. navigator.clipboard.writeText(text) returns a Promise; call it inside an event handler to avoid browser permission errors.',
          code: `document.querySelector("#copy-btn").addEventListener("click", async () => {
  const text = document.querySelector("#output").textContent;
  await navigator.clipboard.writeText(text);
  showToast("Copied!");
});`,
          commonMistake: 'The Clipboard API requires HTTPS or localhost — it will silently fail on http:// origins.',
        },
        validation: { type: 'rule-based', rules: ['contains-clipboard-writetext'] }
      },
      {
        id: "js-09-o4",
        description: "Offload a CPU-intensive sort to a Web Worker",
        hint: {
          explanation: 'Web Workers run JavaScript on a background thread, keeping the main thread free for UI updates. Communication is via postMessage/onmessage; data is transferred by structured clone.',
          code: `// main.js
const worker = new Worker("sort-worker.js");
worker.postMessage({ data: hugeArray });
worker.onmessage = (e) => renderSorted(e.data);

// sort-worker.js
self.onmessage = (e) => {
  const sorted = e.data.data.sort((a, b) => a - b);
  self.postMessage(sorted);
};`,
          commonMistake: 'Workers cannot access the DOM — they can only communicate with the main thread via messages.',
        },
        validation: { type: 'rule-based', rules: ['contains-new-worker', 'contains-postmessage'] }
      },
    ],
    difficulty: "Expert",
    xpReward: 525,
    estimatedTime: "4.5 hr",
  },
  {
    id: "js-boss",
    title: "⚔️ BOSS: The Vanilla SPA Colossus",
    description:
      "No frameworks. No libraries. Build a complete single-page application in vanilla JavaScript: client-side routing, state management, API integration, and a component pattern — all from first principles.",
    objectives: [
      {
        id: "js-boss-o1",
        description: "Implement a hash-based or History API client-side router with 4 routes",
        hint: {
          explanation: 'Hash routing uses window.location.hash and the hashchange event. History API routing uses history.pushState and the popstate event for cleaner URLs. Both let you update the view without a full page reload.',
          code: `// Hash-based
window.addEventListener("hashchange", () => router(location.hash));

// History API
function navigate(path) {
  history.pushState(null, "", path);
  router(path);
}
window.addEventListener("popstate", () => router(location.pathname));`,
          commonMistake: 'History API routing requires server-side fallback (return index.html for all routes) — hash routing works without server config.',
        },
        validation: { type: 'rule-based', rules: ['contains-hashchange-or-popstate', 'contains-pushstate-or-hashbang'] }
      },
      {
        id: "js-boss-o2",
        description: "Build a reactive state store using the Observer pattern",
        hint: {
          explanation: 'The Observer pattern has a Store that holds state and a list of subscriber callbacks. Any state change calls notify(), which invokes every subscriber with the new state.',
          code: `function createStore(initial) {
  let state = initial;
  const subscribers = new Set();
  return {
    subscribe(fn) { subscribers.add(fn); return () => subscribers.delete(fn); },
    getState() { return state; },
    setState(next) { state = { ...state, ...next }; subscribers.forEach(fn => fn(state)); },
  };
}`,
          commonMistake: 'Mutating state directly (state.count++) will not trigger notifications — always replace state with a new object.',
        },
        validation: { type: 'rule-based', rules: ['contains-subscribe-pattern', 'contains-notify-or-dispatch'] }
      },
      {
        id: "js-boss-o3",
        description: "Integrate a real public REST API with loading, error, and empty states",
        hint: {
          explanation: 'A real API integration requires handling all three states: loading (show spinner), error (show message), and success (render data). Use a state machine approach to keep them separate.',
          code: `async function loadData(url) {
  setState({ status: "loading" });
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.statusText);
    const data = await res.json();
    setState({ status: "success", data });
  } catch (err) {
    setState({ status: "error", message: err.message });
  }
}`,
        },
        validation: { type: 'rule-based', rules: ['contains-fetch-call', 'contains-loading-state-handling', 'contains-error-state-handling'] }
      },
      {
        id: "js-boss-o4",
        description: "Implement a reusable component factory with lifecycle hooks (mount/unmount)",
        hint: {
          explanation: 'A component factory is a function that returns a component object with a render method and lifecycle hooks. The factory owns its own DOM node and knows how to clean itself up.',
          code: `function createComponent({ el, state }) {
  return {
    mount() { el.innerHTML = \`<p>\${state.text}</p>\`; },
    unmount() { el.innerHTML = ""; },
    update(newState) { state = newState; this.mount(); },
  };
}`,
          commonMistake: 'Forgetting to call unmount before replacing a component leaks event listeners — always clean up before re-rendering.',
        },
        validation: { type: 'rule-based', rules: ['contains-component-factory', 'contains-mount-unmount-hooks'] }
      },
      {
        id: "js-boss-o5",
        description: "Add offline support using localStorage caching of API responses",
        hint: {
          explanation: 'Cache API responses in localStorage with a timestamp. On load, check if a cached response exists and is fresh; if so, render it immediately.',
          code: `const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

async function fetchWithCache(url) {
  const cached = localStorage.getItem(url);
  if (cached) {
    const { data, ts } = JSON.parse(cached);
    if (Date.now() - ts < CACHE_TTL) return data;
  }
  const data = await fetch(url).then(r => r.json());
  localStorage.setItem(url, JSON.stringify({ data, ts: Date.now() }));
  return data;
}`,
          commonMistake: 'localStorage is limited to ~5MB per origin — do not cache large API responses without a size budget strategy.',
        },
        validation: { type: 'rule-based', rules: ['contains-localstorage-setitem', 'contains-localstorage-getitem'] }
      },
      {
        id: "js-boss-o6",
        description: "Achieve a Lighthouse Performance score above 90",
        hint: {
          explanation: 'A Lighthouse Performance score above 90 requires fast TTFB, minimal render-blocking resources, optimised images, and low CLS. Profile first, then fix the actual bottleneck.',
          code: `// Key metrics:
// LCP (Largest Contentful Paint) < 2.5s -> preload hero images
// CLS (Cumulative Layout Shift) < 0.1 -> set image dimensions
// INP < 200ms -> defer heavy JS, use Web Workers`,
          commonMistake: 'Do not optimise blindly — profile first, fix the actual bottleneck, measure again.',
        },
        validation: { type: 'manual' }
      },
    ],
    difficulty: "Boss",
    xpReward: 1500,
    estimatedTime: "10 hr",
    isBossQuest: true,
  },
];

// ─────────────────────────────────────────────
// REACT QUESTS
// ─────────────────────────────────────────────

const reactQuests: Quest[] = [
  {
    id: "react-01",
    title: "The First Component",
    description:
      "Enter the React universe. Build your first functional components, understand JSX, and pass your first props down the tree.",
    objectives: [
      {
        id: "react-01-o1",
        description: "Create a functional component that accepts and renders props",
        hint: {
          explanation: 'A functional component is a plain JavaScript function that returns JSX. Props are passed as an object parameter — destructure them for cleaner code.',
          code: `function Greeting({ name, role }) {
  return (
    <div>
      <h1>Hello, {name}!</h1>
      <p>Role: {role}</p>
    </div>
  );
}

<Greeting name="Alice" role="Admin" />`,
          commonMistake: 'Component names must start with a capital letter — lowercase names are treated as HTML elements by JSX.',
        },
        validation: { type: 'rule-based', rules: ['contains-react-functional-component', 'contains-props-usage'] }
      },
      {
        id: "react-01-o2",
        description: "Use JSX expressions to render dynamic values",
        hint: {
          explanation: 'JSX expressions are JavaScript values wrapped in {}. You can embed variables, function calls, ternaries, and array.map() — but not statements like if or for.',
          code: `function Card({ user }) {
  return (
    <div className="card">
      <p>{user.isAdmin ? "Admin" : "User"}</p>
      <p>Joined {new Date(user.createdAt).toLocaleDateString()}</p>
    </div>
  );
}`,
          commonMistake: 'You cannot use if statements inside JSX — use a ternary (? :) or logical && for conditional rendering.',
        },
        validation: { type: 'rule-based', rules: ['contains-jsx-expression'] }
      },
      {
        id: "react-01-o3",
        description: "Compose 3 child components inside a parent",
        hint: {
          explanation: 'Composing components means using them as JSX tags inside a parent. The parent renders all children, each receiving its own props.',
          code: `function App() {
  return (
    <div>
      <Header title="My App" />
      <Sidebar links={navLinks} />
      <MainContent posts={posts} />
    </div>
  );
}`,
          commonMistake: 'Each component should do one thing — if a component does too much, break it into smaller composable pieces.',
        },
        validation: { type: 'rule-based', rules: ['contains-min-3-jsx-component-tags'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 150,
    estimatedTime: "1 hr",
  },
  {
    id: "react-02",
    title: "State of the Art",
    description:
      "Give components memory. Build interactive UI with useState, understanding the immutable update pattern and re-render cycle.",
    objectives: [
      {
        id: "react-02-o1",
        description: "Build a counter with useState and increment/decrement/reset",
        hint: {
          explanation: 'useState returns a [value, setter] pair. Calling the setter triggers a re-render with the new value. Always use the setter — never mutate the state variable directly.',
          code: `function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>{count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(count - 1)}>-</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}`,
          commonMistake: 'count++ mutates the variable but does not tell React to re-render. Always call setCount with the new value.',
        },
        validation: { type: 'rule-based', rules: ['contains-usestate-hook', 'contains-setstate-call'] }
      },
      {
        id: "react-02-o2",
        description: "Manage a form's controlled inputs with useState",
        hint: {
          explanation: 'A controlled input has its value driven by state and updates that state via onChange. The input never has its own internal value — React is the single source of truth.',
          code: `function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
    </form>
  );
}`,
          commonMistake: 'If you set value without an onChange handler, React makes the input read-only and warns in the console.',
        },
        validation: { type: 'rule-based', rules: ['contains-controlled-input-pattern'] }
      },
      {
        id: "react-02-o3",
        description: "Use functional updates to derive new state from previous state",
        hint: {
          explanation: 'When the new state depends on the previous state, pass a function to the setter. This guarantees you are working with the latest state, especially when multiple updates are batched.',
          code: `function Counter() {
  const [count, setCount] = useState(0);
  // Safe: uses the actual previous value
  const increment = () => setCount(prev => prev + 1);
}`,
          commonMistake: 'This matters most in event handlers called in quick succession or inside useEffect — always use functional updates when the new state depends on the old.',
        },
        validation: { type: 'rule-based', rules: ['contains-functional-setstate'] }
      },
    ],
    difficulty: "Novice",
    xpReward: 175,
    estimatedTime: "1.5 hr",
  },
  {
    id: "react-03",
    title: "The Side Effect Mage",
    description:
      "Master useEffect to synchronize with the outside world. Fetch data, set up subscriptions, and always clean up after yourself.",
    objectives: [
      {
        id: "react-03-o1",
        description: "Fetch data on mount with useEffect and display it",
        hint: {
          explanation: 'useEffect runs after every render by default. With an empty dependency array [], it runs once after the initial mount — perfect for data fetching on load.',
          code: `function UserList() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch("/api/users")
      .then(r => r.json())
      .then(setUsers);
  }, []); // runs once on mount

  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}`,
          commonMistake: 'Omitting the dependency array causes the effect to run on every render — this typically creates infinite fetch loops.',
        },
        validation: { type: 'rule-based', rules: ['contains-useeffect-hook', 'contains-fetch-call'] }
      },
      {
        id: "react-03-o2",
        description: "Re-fetch when a dependency changes using the dependency array",
        hint: {
          explanation: 'Adding values to the dependency array tells React to re-run the effect whenever those values change. This is how you re-fetch when a user picks a different filter or navigates to a different ID.',
          code: `function UserDetail({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch(\`/api/users/\${userId}\`)
      .then(r => r.json())
      .then(setUser);
  }, [userId]); // re-fetches when userId changes
}`,
          commonMistake: 'If you reference a variable inside useEffect but do not include it in the dependency array, you will read a stale value.',
        },
        validation: { type: 'rule-based', rules: ['contains-useeffect-dependency-array'] }
      },
      {
        id: "react-03-o3",
        description: "Return a cleanup function to cancel a fetch or clear a timer",
        hint: {
          explanation: 'The cleanup function returned from useEffect runs before the next effect and when the component unmounts. Use it to cancel in-flight requests or clear timers.',
          code: `useEffect(() => {
  const controller = new AbortController();
  fetch(url, { signal: controller.signal })
    .then(r => r.json())
    .then(setData)
    .catch(e => { if (e.name !== "AbortError") setError(e); });
  return () => controller.abort();
}, [url]);`,
          commonMistake: 'Forgetting cleanup causes state update warnings on unmounted components and potential memory leaks.',
        },
        validation: { type: 'rule-based', rules: ['contains-useeffect-cleanup-return'] }
      },
    ],
    difficulty: "Apprentice",
    xpReward: 250,
    estimatedTime: "2 hr",
  },
  {
    id: "react-04",
    title: "The Custom Hook Forge",
    description:
      "Hooks are composable superpowers. Extract repeated logic into custom hooks: useFetch, useLocalStorage, and useDebounce.",
    objectives: [
      {
        id: "react-04-o1",
        description: "Build a useFetch hook that returns { data, loading, error }",
        hint: {
          explanation: 'Custom hooks are functions named use* that call other hooks. They extract stateful logic so multiple components can share it without duplicating code.',
          code: `function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(url)
      .then(r => r.json())
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [url]);

  return { data, loading, error };
}`,
          commonMistake: 'Hooks must be called at the top level of a component or custom hook — never inside conditionals or loops.',
        },
        validation: { type: 'rule-based', rules: ['contains-custom-hook-named-usefetch', 'contains-loading-error-data-state'] }
      },
      {
        id: "react-04-o2",
        description: "Create a useLocalStorage hook that syncs state to localStorage",
        hint: {
          explanation: 'useLocalStorage syncs React state with localStorage so the value persists across page refreshes. Initialise from storage, write on change.',
          code: `function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored !== null ? JSON.parse(stored) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}`,
          commonMistake: 'Use a lazy initialiser (pass a function to useState) to read from localStorage only once on mount, not on every render.',
        },
        validation: { type: 'rule-based', rules: ['contains-custom-hook-named-uselocalstorage', 'contains-localstorage-setitem'] }
      },
      {
        id: "react-04-o3",
        description: "Implement a useDebounce hook and apply it to a search input",
        hint: {
          explanation: 'useDebounce delays updating the debounced value until the user stops typing for delay ms. Clearing the timer in cleanup prevents it from firing on stale values.',
          code: `function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`,
          commonMistake: 'Debounce the value, not the fetch call — debouncing in the effect itself can still trigger redundant renders.',
        },
        validation: { type: 'rule-based', rules: ['contains-custom-hook-named-usedebounce', 'contains-settimeout-in-useeffect'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 375,
    estimatedTime: "3 hr",
  },
  {
    id: "react-05",
    title: "The Context Conduit",
    description:
      "Eliminate prop drilling with React Context. Build a global theme system and an auth context that any component can consume.",
    objectives: [
      {
        id: "react-05-o1",
        description: "Create a ThemeContext with light/dark toggle accessible app-wide",
        hint: {
          explanation: 'createContext creates a context object. Wrap your component tree in Context.Provider with a value prop, and any descendant can read that value with useContext — no prop drilling needed.',
          code: `const ThemeContext = createContext("light");

function App() {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <Page />
    </ThemeContext.Provider>
  );
}

function Button() {
  const { theme } = useContext(ThemeContext);
  return <button className={\`btn btn--\${theme}\`}>Click</button>;
}`,
          commonMistake: 'Forgetting to wrap components in the Provider means useContext returns the context default value, which can be confusing to debug.',
        },
        validation: { type: 'rule-based', rules: ['contains-createcontext', 'contains-context-provider'] }
      },
      {
        id: "react-05-o2",
        description: "Build an AuthContext that exposes user, login, and logout",
        hint: {
          explanation: 'An AuthContext exposes the current user and auth methods globally. Store the user object (or null) in state and provide login/logout functions that update it.',
          code: `const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}`,
          commonMistake: 'Create a custom useAuth hook instead of calling useContext(AuthContext) directly — it is easier to consume and lets you add error boundaries later.',
        },
        validation: { type: 'rule-based', rules: ['contains-createcontext', 'contains-usecontext-hook'] }
      },
      {
        id: "react-05-o3",
        description: "Memoize context values to prevent unnecessary re-renders",
        hint: {
          explanation: 'The context value object is recreated on every render, causing all consumers to re-render. Memoize it with useMemo so consumers only re-render when the actual data changes.',
          code: `function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = useCallback((u) => setUser(u), []);
  const logout = useCallback(() => setUser(null), []);
  const value = useMemo(
    () => ({ user, login, logout }),
    [user, login, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}`,
          commonMistake: 'Memoizing the value is only effective if the functions in it are also stable (useCallback) — a new function reference breaks the memo.',
        },
        validation: { type: 'rule-based', rules: ['contains-usememo-hook'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 350,
    estimatedTime: "2.5 hr",
  },
  {
    id: "react-06",
    title: "Performance Potion",
    description:
      "Fast React apps don't happen by accident. Use React.memo, useMemo, useCallback, and the React Profiler to eliminate wasted renders.",
    objectives: [
      {
        id: "react-06-o1",
        description: "Identify a component that re-renders unnecessarily using React DevTools Profiler",
        hint: {
          explanation: 'React DevTools Profiler records renders during an interaction. Look for components that show in the flame chart when only unrelated state changed — those are unnecessary re-renders.',
          code: `// In Chrome with React DevTools:
// 1. Open DevTools -> Profiler tab
// 2. Click Record
// 3. Interact with the UI
// 4. Stop recording -> inspect the flame chart`,
          commonMistake: 'Re-renders are not always a problem — profile first, then optimise only hot paths that actually affect perceived performance.',
        },
        validation: { type: 'manual' }
      },
      {
        id: "react-06-o2",
        description: "Wrap it with React.memo and prove render count drops",
        hint: {
          explanation: 'React.memo wraps a component and shallowly compares its props. If props have not changed, it skips the re-render. This is only useful for expensive renders — do not apply it everywhere.',
          code: `const ExpensiveList = React.memo(function ExpensiveList({ items }) {
  return (
    <ul>
      {items.map(item => <li key={item.id}>{item.name}</li>)}
    </ul>
  );
});`,
          commonMistake: 'React.memo uses shallow comparison — if items is a new array with the same contents, the component still re-renders.',
        },
        validation: { type: 'rule-based', rules: ['contains-react-memo'] }
      },
      {
        id: "react-06-o3",
        description: "Stabilize a callback prop with useCallback and an expensive value with useMemo",
        hint: {
          explanation: 'useCallback memoizes a function so it keeps the same reference between renders. useMemo memoizes a computed value. Both prevent downstream re-renders caused by new object/function references.',
          code: `function Parent() {
  const [count, setCount] = useState(0);
  const handleClick = useCallback(() => console.log("clicked"), []);
  const sorted = useMemo(() => items.slice().sort(), [items]);
  return <Child onClick={handleClick} data={sorted} />;
}`,
          commonMistake: 'Both hooks have overhead — memoization itself is not free. Only use them when profiling shows a measurable improvement.',
        },
        validation: { type: 'rule-based', rules: ['contains-usecallback-hook', 'contains-usememo-hook'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 400,
    estimatedTime: "3 hr",
  },
  {
    id: "react-07",
    title: "The Reducer Realm",
    description:
      "Complex state logic needs structure. Replace a tangle of useState calls with useReducer and a clean action-dispatch pattern.",
    objectives: [
      {
        id: "react-07-o1",
        description: "Convert a multi-state shopping cart component to useReducer",
        hint: {
          explanation: 'useReducer takes a reducer function (state, action) => newState and an initial state. It returns the current state and a dispatch function. Use it when state has multiple sub-values or transitions are complex.',
          code: `const initialState = { items: [], total: 0 };

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": return { ...state, items: [...state.items, action.payload] };
    default: return state;
  }
}

const [state, dispatch] = useReducer(cartReducer, initialState);`,
          commonMistake: 'Never mutate state in the reducer — always return a new object. Spread or use Immer for nested updates.',
        },
        validation: { type: 'rule-based', rules: ['contains-usereducer-hook'] }
      },
      {
        id: "react-07-o2",
        description: "Handle at least 5 action types: ADD, REMOVE, UPDATE_QTY, CLEAR, APPLY_COUPON",
        hint: {
          explanation: 'Each action type handles a specific state transition. Using string constants prevents typos from causing silent failures.',
          code: `const ADD = "ADD";
const REMOVE = "REMOVE";
const UPDATE_QTY = "UPDATE_QTY";
const CLEAR = "CLEAR";

function cartReducer(state, action) {
  switch (action.type) {
    case ADD: return { ...state, items: [...state.items, action.payload] };
    case CLEAR: return { ...state, items: [] };
    default: return state;
  }
}`,
          commonMistake: 'Always include a default case that returns state unchanged — unknown action types should be a no-op.',
        },
        validation: { type: 'rule-based', rules: ['contains-min-5-action-types'] }
      },
      {
        id: "react-07-o3",
        description: "Combine Context + useReducer to share cart state globally",
        hint: {
          explanation: 'Combine Context with useReducer by providing both state and dispatch through context. Splitting them into two contexts prevents components that only dispatch from re-rendering when state changes.',
          code: `const CartStateCtx = createContext(null);
const CartDispatchCtx = createContext(null);

function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  return (
    <CartStateCtx.Provider value={state}>
      <CartDispatchCtx.Provider value={dispatch}>
        {children}
      </CartDispatchCtx.Provider>
    </CartStateCtx.Provider>
  );
}`,
          commonMistake: 'Splitting state and dispatch contexts means components that only dispatch (like buttons) do not re-render when state changes.',
        },
        validation: { type: 'rule-based', rules: ['contains-createcontext', 'contains-usereducer-hook', 'contains-context-provider'] }
      },
    ],
    difficulty: "Journeyman",
    xpReward: 425,
    estimatedTime: "3 hr",
  },
  {
    id: "react-08",
    title: "The Server Whisperer",
    description:
      "Data fetching done right. Integrate React Query (TanStack Query) to manage server state, caching, and optimistic mutations.",
    objectives: [
      {
        id: "react-08-o1",
        description: "Set up QueryClient and wrap the app in QueryClientProvider",
        hint: {
          explanation: 'QueryClient manages the cache and configuration. QueryClientProvider makes it available to the component tree. Create the QueryClient outside the component to avoid recreating it on every render.',
          code: `import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
    </QueryClientProvider>
  );
}`,
          commonMistake: 'Creating QueryClient inside the component means a new instance and empty cache on every render. Define it at module level.',
        },
        validation: { type: 'rule-based', rules: ['contains-queryclient-instantiation', 'contains-queryclientprovider'] }
      },
      {
        id: "react-08-o2",
        description: "Fetch a list and a detail resource using useQuery with proper cache keys",
        hint: {
          explanation: 'useQuery takes a queryKey (used as cache key) and a queryFn (async function that fetches). It returns { data, isLoading, error }. Use array keys to namespace related queries.',
          code: `const { data: users, isLoading } = useQuery({
  queryKey: ["users"],
  queryFn: () => fetch("/api/users").then(r => r.json()),
});

const { data: user } = useQuery({
  queryKey: ["users", userId],
  queryFn: () => fetch(\`/api/users/\${userId}\`).then(r => r.json()),
  enabled: !!userId,
});`,
          commonMistake: 'The queryKey must be serialisable and unique — include all variables the query depends on or you will get stale cache hits.',
        },
        validation: { type: 'rule-based', rules: ['contains-usequery-hook'] }
      },
      {
        id: "react-08-o3",
        description: "Implement a create mutation with useMutation and optimistic updates",
        hint: {
          explanation: 'useMutation handles create/update/delete operations. The onMutate callback for optimistic updates runs before the server request, letting you update the cache immediately.',
          code: `const mutation = useMutation({
  mutationFn: (newTodo) => fetch("/api/todos", {
    method: "POST",
    body: JSON.stringify(newTodo),
  }).then(r => r.json()),
  onMutate: async (newTodo) => {
    await queryClient.cancelQueries({ queryKey: ["todos"] });
    const prev = queryClient.getQueryData(["todos"]);
    queryClient.setQueryData(["todos"], old => [...old, { ...newTodo, id: "temp" }]);
    return { prev };
  },
  onError: (err, _, ctx) => queryClient.setQueryData(["todos"], ctx.prev),
  onSettled: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
});`,
          commonMistake: 'Always cancel in-flight queries in onMutate to prevent optimistic updates being overwritten by stale server responses.',
        },
        validation: { type: 'rule-based', rules: ['contains-usemutation-hook', 'contains-oncancelmutate-or-optimistic'] }
      },
      {
        id: "react-08-o4",
        description: "Add pagination or infinite scrolling using useInfiniteQuery",
        hint: {
          explanation: 'useInfiniteQuery fetches paginated data. getNextPageParam extracts the next page cursor from the last page. Call fetchNextPage to load more.',
          code: `const { data, fetchNextPage, hasNextPage } = useInfiniteQuery({
  queryKey: ["posts"],
  queryFn: ({ pageParam = 1 }) =>
    fetch(\`/api/posts?page=\${pageParam}\`).then(r => r.json()),
  getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
});

const posts = data?.pages.flatMap(p => p.items) ?? [];`,
          commonMistake: 'Return undefined (not null or false) from getNextPageParam to signal there are no more pages — otherwise hasNextPage stays true.',
        },
        validation: { type: 'rule-based', rules: ['contains-useinfinitequery-hook'] }
      },
    ],
    difficulty: "Expert",
    xpReward: 550,
    estimatedTime: "4.5 hr",
  },
  {
    id: "react-09",
    title: "The Testing Templar",
    description:
      "Untested code is a liability. Write a robust test suite using React Testing Library for components, custom hooks, and user interactions.",
    objectives: [
      {
        id: "react-09-o1",
        description: "Write render tests for 5 components using RTL and jest",
        hint: {
          explanation: 'React Testing Library renders components into a real DOM and encourages querying by accessible roles and text, mimicking how users interact.',
          code: `import { render, screen } from "@testing-library/react";

test("renders button text", () => {
  render(<Button label="Submit" />);
  expect(screen.getByRole("button", { name: /submit/i })).toBeInTheDocument();
});`,
          commonMistake: 'Avoid querying by class name or id — those are implementation details. Query by role, label, or visible text to write resilient tests.',
        },
        validation: { type: 'rule-based', rules: ['contains-render-from-rtl', 'contains-expect-assertion'] }
      },
      {
        id: "react-09-o2",
        description: "Test user interactions with userEvent (typing, clicking, submitting)",
        hint: {
          explanation: 'userEvent simulates real browser events unlike fireEvent which fires a single synthetic event. Always use userEvent.setup() for correct async behaviour.',
          code: `import userEvent from "@testing-library/user-event";

test("typing updates input", async () => {
  const user = userEvent.setup();
  render(<SearchInput />);
  const input = screen.getByRole("searchbox");
  await user.type(input, "hello");
  expect(input).toHaveValue("hello");
});`,
          commonMistake: 'userEvent methods are async — always await them. Forgetting await causes assertions to run before the events complete.',
        },
        validation: { type: 'rule-based', rules: ['contains-userevent-import', 'contains-userevent-type-or-click'] }
      },
      {
        id: "react-09-o3",
        description: "Mock a fetch call and test loading, success, and error states",
        hint: {
          explanation: 'Use jest.fn() or MSW (Mock Service Worker) to intercept fetch calls. MSW is preferred because it intercepts at the network level, making tests more realistic.',
          code: `import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

const server = setupServer(
  http.get("/api/users", () => HttpResponse.json(mockUsers))
);
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());`,
          commonMistake: 'Do not forget to reset handlers between tests — stale mocks from one test can make the next test pass or fail unexpectedly.',
        },
        validation: { type: 'rule-based', rules: ['contains-jest-mock-or-msw', 'contains-loading-error-data-state'] }
      },
      {
        id: "react-09-o4",
        description: "Test a custom hook using renderHook",
        hint: {
          explanation: 'renderHook renders a custom hook in isolation, letting you test it without building a component around it. act() wraps state updates to ensure React flushes them before assertions run.',
          code: `import { renderHook, act } from "@testing-library/react";
import { useCounter } from "./useCounter";

test("increments counter", () => {
  const { result } = renderHook(() => useCounter(0));
  act(() => result.current.increment());
  expect(result.current.count).toBe(1);
});`,
          commonMistake: 'Access the latest hook return value through result.current — the result object is stable but .current updates after each render.',
        },
        validation: { type: 'rule-based', rules: ['contains-renderhook-from-rtl'] }
      },
    ],
    difficulty: "Expert",
    xpReward: 575,
    estimatedTime: "5 hr",
  },
  {
    id: "react-boss",
    title: "⚔️ BOSS: The Full-Stack React Citadel",
    description:
      "The supreme React challenge. Build a production-grade full-stack application with Next.js App Router, Server Components, Server Actions, TanStack Query, authentication, dark mode, animations, and a full test suite. Prove you are a React master.",
    objectives: [
      {
        id: "react-boss-o1",
        description: "Scaffold a Next.js 15 App Router app with TypeScript and Tailwind",
        hint: {
          explanation: 'The App Router lives in the app/ directory. Each folder is a route segment; page.tsx makes it a page. TypeScript and Tailwind are configured in tsconfig.json and tailwind.config.ts.',
          code: `npx create-next-app@latest my-app \
  --typescript --tailwind --app --src-dir

# Structure:
# app/
#   layout.tsx
#   page.tsx
#   dashboard/
#     page.tsx`,
          commonMistake: 'Do not confuse the Pages Router (pages/) with the App Router (app/) — they use different conventions.',
        },
        validation: { type: 'rule-based', rules: ['contains-nextjs-app-dir', 'contains-typescript-config', 'contains-tailwind-config'] }
      },
      {
        id: "react-boss-o2",
        description: "Implement authentication with NextAuth.js including protected routes via middleware",
        hint: {
          explanation: 'NextAuth.js handles OAuth and credential sessions. Middleware protects routes by redirecting unauthenticated users before the page renders.',
          code: `// middleware.ts
export { auth as middleware } from "@/auth";
export const config = { matcher: ["/dashboard/:path*"] };

// auth.ts
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
export const { handlers, auth } = NextAuth({ providers: [GitHub] });`,
          commonMistake: 'Middleware runs on the Edge Runtime — avoid importing Node.js-only modules like bcrypt in middleware.ts.',
        },
        validation: { type: 'rule-based', rules: ['contains-nextauth-config', 'contains-nextjs-middleware'] }
      },
      {
        id: "react-boss-o3",
        description: "Build at least 5 Server Components and 5 Client Components with clear separation",
        hint: {
          explanation: 'Server Components (the default in App Router) fetch data and render HTML on the server with no JavaScript shipped. Add use client at the top of a file to make it a Client Component that can use hooks and browser APIs.',
          code: `// ServerComponent.tsx (server by default)
async function PostList() {
  const posts = await db.query("SELECT * FROM posts");
  return <ul>{posts.map(p => <li key={p.id}>{p.title}</li>)}</ul>;
}

// ClientComponent.tsx
"use client";
function LikeButton({ postId }) {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(!liked)}>Like</button>;
}`,
          commonMistake: 'You cannot import a Client Component into a Server Component and have it remain server-only. Use the use client boundary deliberately.',
        },
        validation: { type: 'rule-based', rules: ['contains-use-client-directive', 'contains-min-5-server-components'] }
      },
      {
        id: "react-boss-o4",
        description: "Use Server Actions for all data mutations (create, update, delete)",
        hint: {
          explanation: 'Server Actions are async functions marked with use server. Call them directly from Client Components or form actions. They run on the server and can access databases and secrets.',
          code: `"use server";
import { revalidatePath } from "next/cache";

export async function createPost(formData: FormData) {
  const title = formData.get("title") as string;
  await db.insert({ title });
  revalidatePath("/posts");
}

// In a Client Component:
<form action={createPost}>
  <input name="title" />
  <button type="submit">Create</button>
</form>`,
          commonMistake: 'Server Actions are exposed as POST endpoints — always validate and sanitise input server-side.',
        },
        validation: { type: 'rule-based', rules: ['contains-use-server-directive'] }
      },
      {
        id: "react-boss-o5",
        description: "Integrate TanStack Query for client-side server state with optimistic updates",
        hint: {
          explanation: 'Use TanStack Query alongside Server Components. Dehydrate the server-side cache to avoid a loading flash on first render.',
          code: `import { HydrationBoundary, dehydrate } from "@tanstack/react-query";

export default async function Page() {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery({ queryKey: ["posts"], queryFn: fetchPosts });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostList />
    </HydrationBoundary>
  );
}`,
        },
        validation: { type: 'rule-based', rules: ['contains-queryclientprovider', 'contains-usemutation-hook', 'contains-oncancelmutate-or-optimistic'] }
      },
      {
        id: "react-boss-o6",
        description: "Implement dark mode with next-themes and a custom design token system",
        hint: {
          explanation: 'next-themes wraps your app and applies a class or data attribute to <html> based on the chosen theme. Pair it with Tailwind darkMode: class config and CSS variables.',
          code: `import { ThemeProvider } from "next-themes";

export default function RootLayout({ children }) {
  return (
    <html suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}`,
          commonMistake: 'suppressHydrationWarning on <html> is required — the theme class is set client-side so there will always be a mismatch during SSR.',
        },
        validation: { type: 'rule-based', rules: ['contains-next-themes-provider'] }
      },
      {
        id: "react-boss-o7",
        description: "Add Framer Motion page transitions and micro-interaction animations",
        hint: {
          explanation: 'Framer Motion\'s motion.div component accepts layout, initial, animate, exit, and transition props. Wrap routes in AnimatePresence to enable exit animations.',
          code: `import { motion, AnimatePresence } from "framer-motion";

function Page() {
  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      ...
    </motion.main>
  );
}`,
          commonMistake: 'AnimatePresence only triggers exit animations for components it directly wraps — ensure the exiting component is a direct child.',
        },
        validation: { type: 'rule-based', rules: ['contains-framer-motion-import', 'contains-motion-component'] }
      },
      {
        id: "react-boss-o8",
        description: "Write a test suite covering 80%+ of components and all critical user flows",
        hint: {
          explanation: 'Target 80% coverage by writing tests for every user-facing component and critical path (auth flow, data mutation, error states). Measure with jest --coverage.',
          code: `# Run coverage report:
npx jest --coverage

# Focus areas:
# - Auth flow: login, logout, protected route redirect
# - Data mutations: create, update, delete
# - Error boundaries and loading states`,
          commonMistake: '100% coverage does not mean your tests are good — focus on testing behaviour, not implementation details.',
        },
        validation: { type: 'rule-based', rules: ['contains-render-from-rtl', 'contains-userevent-import'] }
      },
      {
        id: "react-boss-o9",
        description: "Deploy to Vercel and score 90+ on all Lighthouse categories",
        hint: {
          explanation: 'Deploy to Vercel by connecting your GitHub repo in the Vercel dashboard. Run Lighthouse to measure all four categories: Performance, Accessibility, Best Practices, SEO.',
          code: `npx vercel

# Then run Lighthouse:
npx lighthouse https://your-app.vercel.app \
  --output=html --view`,
          commonMistake: 'Lighthouse scores vary by network/CPU conditions — run it in Incognito with extensions disabled for consistent results.',
        },
        validation: { type: 'manual' }
      },
    ],
    difficulty: "Boss",
    xpReward: 2000,
    estimatedTime: "16 hr",
    isBossQuest: true,
  },
];

// ─────────────────────────────────────────────
// LEARNING PATH EXPORT
// ─────────────────────────────────────────────

export const learningPath: QuestSection[] = [
  {
    category: "HTML",
    quests: htmlQuests,
  },
  {
    category: "CSS",
    quests: cssQuests,
  },
  {
    category: "JavaScript",
    quests: javascriptQuests,
  },
  {
    category: "React",
    quests: reactQuests,
  },
];

// ─────────────────────────────────────────────
// UTILITY HELPERS
// ─────────────────────────────────────────────

export const totalXP = learningPath.reduce(
  (sum, section) =>
    sum + section.quests.reduce((sSum, q) => sSum + q.xpReward, 0),
  0
);

export const totalQuests = learningPath.reduce(
  (sum, section) => sum + section.quests.length,
  0
);

export const bossQuests = learningPath.flatMap((section) =>
  section.quests.filter((q) => q.isBossQuest)
);

export const getQuestsByDifficulty = (difficulty: Difficulty): Quest[] =>
  learningPath.flatMap((section) =>
    section.quests.filter((q) => q.difficulty === difficulty)
  );

export const getQuestById = (id: string): Quest | undefined =>
  learningPath.flatMap((s) => s.quests).find((q) => q.id === id);

export default learningPath;
