<script setup>
import LocalClock from './LocalClock.vue';
</script>

<template>
  <footer class="section footer" id="contact">
    <p class="footer-lead" data-reveal="text">Write to me</p>
    <a class="footer-mail" data-reveal="block" href="mailto:me@alexanderwolf.xyz">me@alexanderwolf.xyz</a>
    <div class="footer-grid">
      <p data-reveal="block">Work<br><a href="mailto:alexander.wolf@jku.at">alexander.wolf@jku.at</a></p>
      <p data-reveal="block">Elsewhere<br><a href="https://github.com/brudi4550">GitHub</a>, <a href="https://stackoverflow.com/users/13034776/brudi4550">Stack Overflow</a></p>
      <p data-reveal="block">Linz, Austria<br><LocalClock /></p>
      <p data-reveal="block">© 2026 Alexander Wolf</p>
    </div>
  </footer>
</template>

<style scoped>
.footer { padding-bottom: var(--pad); }
.footer-lead { color: var(--muted); font-weight: 500; }
.footer-mail {
  display: block;
  font-family: var(--font-display);
  font-weight: 900;
  font-size: 8vw;
  line-height: 0.9;
  text-decoration: none;
  white-space: nowrap;
  margin: 0.5rem 0 clamp(3rem, 8vw, 6rem);
  transition: color 0.4s var(--ease);
}
.footer-mail:hover { color: var(--signal); }
.footer-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.5rem;
  padding-top: 1.25rem;
  border-top: 1.5px solid var(--ink);
  color: var(--muted);
  font-size: 0.95rem;
}
.footer-grid a, .footer-grid time { color: var(--ink); }
.footer-grid time { font-variant-numeric: tabular-nums; }
.footer-grid p:last-child { text-align: right; }

@media (max-width: 800px) {
  .footer-grid { grid-template-columns: 1fr 1fr; }
  .footer-grid p:last-child { text-align: left; }
}
</style>
