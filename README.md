# alexanderwolf.xyz

Personal site of Alexander Wolf. A single-page [Vue 3](https://vuejs.org) app built with
[Vite](https://vite.dev), animated with [GSAP](https://gsap.com) and smooth-scrolled with
[Lenis](https://lenis.darkroom.engineering). Deployed to GitHub Pages.

## Getting started

Requires Node.js (current LTS).

```sh
make dev       # or: npm install && npm run dev   → http://localhost:5173
make build     # production build into dist/
make preview   # build, then serve dist/ locally
make clean     # remove dist/
```

## Project structure

```
index.html              HTML shell: meta tags, fonts, <div id="app">
vite.config.js          Vite + Vue plugin
public/                 Copied as-is to the site root (CNAME, favicon, PDFs)
src/
  main.js               Registers GSAP plugins, detects reduced motion, mounts the app
  App.vue               Page layout; starts the intro animation
  content.js            List content: writing, experience, education
  components/           One component per part of the page
    PageLoader.vue        Full-screen 0–100 counter shown during the intro
    PageRule.vue          Thin vertical line across the page
    HeroSection.vue       Mark + name
    HeroMark.vue          The hand-drawn SVG mark
    AboutSection.vue      About paragraph
    WritingSection.vue    List of papers/theses (from content.js)
    PathSection.vue       Experience and education timelines (from content.js)
    SiteFooter.vue        Contact details
    LocalClock.vue        Live time in Linz
  animations/           Plain JS, independent of Vue
    intro.js              Load sequence and scroll behaviour
    markReveal.js         Eyes-open / lines-draw animation of the mark
    gooReveal.js          Blur-to-sharp "goo" text reveal (hero name, scroll-in text)
    signal.js             WebGL EEG-wave hero background (currently disabled)
  styles/
    base.css            Design tokens (CSS variables), reset, shared classes
```

Each component carries its own `<style scoped>` block. Only things used across components
(colours, fonts, spacing, `.section`, `.section-title`) live in `styles/base.css`.

## Editing content

- **Papers, jobs, education:** edit the arrays in `src/content.js`. Order in the array is
  order on the page. Put new PDFs in `public/assets/documents/` and reference them as
  `/assets/documents/<file>.pdf`.
- **About text:** `src/components/AboutSection.vue`.
- **Contact details:** `src/components/SiteFooter.vue`.
- **Page title / description:** `index.html`.
- **Colours, fonts, spacing:** CSS variables at the top of `src/styles/base.css`.
  `--rule-x` sets where the vertical line (and the hero split) sits.

## Animations

On load, `animations/intro.js` counts the loader to 100, lifts it, goos in the name, draws the
rule, slides in the mark and plays the mark reveal. Scrolling is locked until it finishes. Once the About
section enters the viewport the rule retracts so it never crosses text.

The intro targets elements by class name (`.loader`, `.rule`, `.hero-mark`, `.hero-line`,
`.about`), so keep those classes if you restructure the components. The mark animation
finds its paths through `data-mark="eye-upper" | "eye-lower" | "line"` in `HeroMark.vue`.

Any element with `data-reveal="text"` gets the goo reveal when it scrolls into view
(`animations/gooReveal.js`); it is split into lines with GSAP SplitText.

Users with `prefers-reduced-motion` get no loader and no intro: `main.js` adds a
`no-motion` class to `<html>` and the intro is skipped.

MorphSVG and DrawSVG are GSAP plugins, included in the `gsap` npm package since GSAP 3.13.

### Re-enabling the wave background

`animations/signal.js` exports `createSignal(canvas, { animate })`. To turn it on, add
`<canvas class="signal" aria-hidden="true">` to `HeroSection.vue` (a style for `.signal`
is already there) and call `createSignal` with that canvas from `onMounted`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes
`dist/` to GitHub Pages. In the repository settings, Pages → Source must be set to
**GitHub Actions**. The custom domain comes from `public/CNAME`.
