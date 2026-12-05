<!-- Short intro under the hero, left-aligned. Goos in on scroll (data-reveal). -->
<template>
  <section class="about" aria-label="About">
    <p class="about-text" data-reveal="text">
      I build machine learning systems that try to understand the human body, as part of my
      PhD at <a href="https://www.jku.at" target="_blank" rel="noopener">JKU Linz</a>.
      I'm also into AI safety, design, data analysis, and anything that gets me away
      from a screen.
    </p>
  </section>
</template>

<style scoped>
.about {
  position: relative;
  z-index: 3; /* above the Work stage, which is pulled up under it, and its label backdrops */
  padding: clamp(1.5rem, 4vw, 3rem) var(--pad) 0;
}
.about-text {
  max-width: 28ch;
  font-size: clamp(1.75rem, 4.5vw, 4rem);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -0.02em;
}
</style>
