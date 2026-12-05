<script setup>
import { experience, education } from '../content.js';

const columns = [
  { heading: 'Experience', entries: experience },
  { heading: 'Education', entries: education },
];
</script>

<template>
  <section class="section path" id="path" aria-labelledby="path-title">
    <h2 class="section-title" id="path-title" data-reveal="text">Path</h2>
    <div class="path-cols">
      <div v-for="column in columns" :key="column.heading">
        <h3 class="path-heading">{{ column.heading }}</h3>
        <ol class="timeline">
          <li v-for="entry in column.entries" :key="entry.title">
            <span class="tl-years">{{ entry.years }}</span>
            <div>
              <h4>{{ entry.title }}</h4>
              <p class="tl-org">{{ entry.org }}</p>
              <p v-if="entry.note">{{ entry.note }}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.path-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(2rem, 6vw, 6rem);
}
.path-heading {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(2rem, 4vw, 3.25rem);
  text-transform: uppercase;
  line-height: 1;
  padding-bottom: 1rem;
  border-bottom: 1.5px solid var(--ink);
}
.timeline li {
  display: grid;
  grid-template-columns: 7rem minmax(0, 1fr);
  gap: 1rem;
  padding: 1.25rem 0;
  border-bottom: 1px solid var(--ink);
}
.tl-years { font-variant-numeric: tabular-nums; color: var(--muted); }
.timeline h4 { font-weight: 600; font-size: 1.125rem; }
.tl-org { color: var(--muted); }
.timeline p:not(.tl-org) { margin-top: 0.5rem; max-width: 52ch; }

@media (max-width: 800px) {
  .path-cols { grid-template-columns: 1fr; }
  .timeline li { grid-template-columns: 1fr; gap: 0.25rem; }
}
</style>
