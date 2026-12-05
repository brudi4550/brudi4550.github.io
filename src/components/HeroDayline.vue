<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

// Turns the rule into a 24-hour scale, with a dot at the current time in Linz.
const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Vienna', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

const time = ref('');
const pos = ref(0); // fraction of the day gone, 0–1

function tick() {
  const parts = Object.fromEntries(format.formatToParts(new Date()).map((p) => [p.type, p.value]));
  time.value = Math.floor(Date.now() / 1000);
  pos.value = (+parts.hour * 3600 + +parts.minute * 60 + +parts.second) / 86400;
}

tick();
let timer;
onMounted(() => { timer = setInterval(tick, 1000); });
onUnmounted(() => clearInterval(timer));

const hours = Array.from({ length: 25 }, (_, h) => h);
</script>

<template>
  <div class="dayline" aria-hidden="true">
    <span
      v-for="h in hours"
      :key="h"
      class="dayline-tick"
      :class="{ major: h % 6 === 0 }"
      :style="{ top: `${(h / 24) * 100}%` }"
    >
      <span v-if="h % 6 === 0" class="dayline-label">{{ String(h).padStart(2, '0') }}</span>
    </span>
    <span class="dayline-now" :style="{ top: `${pos * 100}%` }">
      <time class="dayline-time">{{ time }}</time>
    </span>
  </div>
</template>

<style scoped>
/* Starts below the mark's odor lines (the top ~45% of HeroMark, which starts at 5svh) and ends
   2rem above the name (two lines of HeroSection's .hero-name, bottom 1.5rem above the rule's tip at 80svh). */
.dayline {
  --top: max(16svh, calc(5svh + 0.45 * min(21rem, calc(var(--rule-x) - 1.5rem))));
  --bottom: calc(80svh - 3.5rem - 1.7 * clamp(2.25rem, 6vw, 5.5rem));
  position: absolute;
  left: var(--rule-x);
  top: var(--top);
  height: calc(var(--bottom) - var(--top));
  font-family: var(--font-body);
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1;
}
@media (prefers-reduced-motion: no-preference) {
  .dayline { visibility: hidden; } /* shown by the intro */
}

.dayline-tick {
  position: absolute;
  left: 0;
  width: 0.375rem;
  height: 1px;
  background: var(--ink);
}
.dayline-tick.major { width: 0.75rem; }
.dayline-label {
  position: absolute;
  left: 1.125rem;
  top: 50%;
  transform: translateY(-50%);
}

/* Dot on the rule, time to its left. */
.dayline-now {
  position: absolute;
  left: 0;
  width: 0.5625rem;
  height: 0.5625rem;
  border-radius: 50%;
  background: var(--ink);
  transform: translate(-50%, -50%);
}
.dayline-time {
  position: absolute;
  right: calc(clamp(0.75rem, 1.5vw, 1.5rem) + 0.28rem); /* lines up with the notes left of the rule */
  top: 50%;
  transform: translateY(-50%);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
