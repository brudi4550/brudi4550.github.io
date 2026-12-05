<!-- Counter in the bottom-right corner during the intro, over the visible page.
     Animated by animations/intro.js. -->
<template>
  <div class="loader" aria-hidden="true">
    <span class="loader-count">0</span>
  </div>
</template>

<style scoped>
.loader {
  position: fixed;
  right: var(--pad);
  bottom: var(--pad);
  z-index: 50;
  color: var(--ink);
  pointer-events: none;
}
.loader-count {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(5rem, 18vw, 16rem);
  line-height: 0.8;
  font-variant-numeric: tabular-nums;
}
.no-motion .loader { display: none; }

@media (prefers-reduced-motion: reduce) {
  .loader { display: none; }
}
</style>
