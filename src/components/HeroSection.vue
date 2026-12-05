<script setup>
import HeroMark from "./HeroMark.vue";
import HeroDayline from "./HeroDayline.vue";
import HoverImage from "./HoverImage.vue";
import PageRule from "./PageRule.vue";

const PORTRAIT = "/images/63959F06-3F53-4DDE-8791-F82BB9B1CA2E_1_105_c.jpeg";
</script>

<!-- The mark sits just left of the rule, a small note just right of it, at the top.
     The name sits just above where the rule ends and goos in once the mark has loaded.
     The note rides down with the tip of the rule while it draws in.
     -->
<template>
  <section class="hero">
    <PageRule />
    <HeroMark />
    <HeroDayline />
    <p class="hero-top-note">
      <span class="hero-top-note-line">Based in</span>
      <span class="hero-top-note-line">Linz, Austria</span>
    </p>
    <h1 class="hero-name">
      <HoverImage placement="top-right" :src="PORTRAIT">
        <span class="hero-line">Alexander</span>
        <span class="hero-line">Wolf</span>
      </HoverImage>
    </h1>
    <p class="hero-note">
      <br />
      <span class="hero-note-line">human</span>
      <span class="hero-note-line">researcher</span>
      <span class="hero-note-line">idea-to-life-bringer</span>
      <br />
    </p>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 82svh; /* short of a full screen so the about text peeks in below */
  display: grid;
  grid-template-columns: var(--rule-x) minmax(0, 1fr);
  align-content: start;
  align-items: center;
  padding-top: 5svh;
  overflow: hidden;
}
/* Bottom sits just above the tip of the rule (80% down, RULE_END in animations/intro.js). */
.hero-name {
  position: absolute;
  bottom: calc(100% - 80svh + 1.5rem);
  left: var(--rule-x);
  margin: 0;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: clamp(2.25rem, 6vw, 5.5rem);
  line-height: 0.8;
  text-transform: uppercase;
  letter-spacing: -0.05em;
  padding-left: clamp(0.75rem, 1.5vw, 1.5rem);
}
.hero-line {
  display: block;
  padding-top: 0.06em;
}
/* Left of the rule, ending level with its tip (RULE_END in animations/intro.js). */
.hero-note {
  position: absolute;
  bottom: calc(100% - 80svh); /* bottom edge level with the tip, 80% down */
  right: calc(100% - var(--rule-x));
  margin: 0;
  padding-right: clamp(0.75rem, 1.5vw, 1.5rem);
  font-family: var(--font-body);
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.3;
  text-align: right;
}
.hero-note-line,
.hero-top-note-line { display: block; }
/* Right of the rule, level with the top of the mark. */
.hero-top-note {
  position: absolute;
  top: 5svh;
  left: var(--rule-x);
  margin: 0;
  padding-left: clamp(0.75rem, 1.5vw, 1.5rem);
  font-family: var(--font-body);
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.3;
}
/* Hidden until the intro wraps them in the goo filter. */
@media (prefers-reduced-motion: no-preference) {
  .hero-name,
  .hero-note,
  .hero-top-note {
    visibility: hidden;
  }
}
</style>
