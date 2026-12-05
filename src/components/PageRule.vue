<!-- Thin vertical line, a little left of centre, in the hero only.
     Drawn in by the intro, then stays put and scrolls away with the hero. -->
<template>
  <div class="rule" aria-hidden="true"></div>
</template>

<style scoped>
.rule {
  position: absolute;
  top: 3svh; /* gap above the rule, RULE_GAP in animations/intro.js */
  height: calc(100svh - 3svh); /* down to the bottom of the first screen */
  left: var(--rule-x);
  z-index: 30;
  width: 1px;
  background: #fff;
  mix-blend-mode: difference; /* black on white, white on black */
  pointer-events: none;
}
</style>
