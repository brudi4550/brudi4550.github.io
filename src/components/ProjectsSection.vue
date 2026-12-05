<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { projects } from '../content.js';

// "Work 98–<yy>" starts centred. While pinned: "Work" slides to the left edge and
// the years to the right, then vertical scroll drives the projects sideways
// between them, in from under the years, out under "Work".
const STACKED = '(max-width: 640px)';
const years = `98–${String(new Date().getFullYear()).slice(-2)}`;
const stage = ref(null);
let ctx;

onMounted(() => {
  if (document.documentElement.classList.contains('no-motion')) return;

  // Wait for the font so widths are measured in the final typeface.
  document.fonts.ready.then(() => {
    ctx = gsap.context(() => {
      const el = stage.value;
      const head = el.querySelector('.proj-head');
      const left = el.querySelector('.proj-word');
      const right = el.querySelector('.proj-years');
      const win = el.querySelector('.proj-window');
      const track = el.querySelector('.proj-track');

      const pad = () => parseFloat(getComputedStyle(el).paddingLeft);
      // Narrow screens: the labels split vertically (top left, bottom right) instead
      // of sideways, so the projects get the full width. Same breakpoint as the CSS.
      const stacked = window.matchMedia(STACKED);
      // Width the labels take from the window's sides: none when stacked.
      const sideL = () => (stacked.matches ? 0 : left.offsetWidth);
      const sideR = () => (stacked.matches ? 0 : right.offsetWidth);
      const top = (label) => head.offsetTop + label.offsetTop;
      // Left edge within the stage. The head is the labels' offsetParent (positioned),
      // so this holds even while the goo reveal's filter is on it.
      const offset = (label) => head.offsetLeft + label.offsetLeft;
      const last = track.lastElementChild;
      // The track starts just off the right of the window and stops with its last
      // item centred between the two labels (window coordinates).
      const trackStart = () => win.clientWidth;
      const trackEnd = () => (sideL() + win.clientWidth - sideR()) / 2
        - (last.offsetLeft + last.offsetWidth / 2);

      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          // Track phase scrolls about 1:1; the split takes a quarter of that again.
          end: () => `+=${(trackStart() - trackEnd()) * 1.25}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      })
        .to(left, { x: () => pad() - offset(left), duration: 0.5, ease: 'power2.inOut' }, 0)
        .to(right, {
          x: () => el.clientWidth - pad() - offset(right) - right.offsetWidth,
          y: () => (stacked.matches ? el.clientHeight - pad() * 2 - top(right) - right.offsetHeight : 0),
          duration: 0.5, ease: 'power2.inOut',
        }, 0)
        .fromTo(track, { x: trackStart }, { x: trackEnd, duration: 2 }, 0.5);

      // Stacked, "Work" rises 1:1 with the scroll, unscrubbed, so it keeps its gap
      // to the text above (still scrolling out) instead of running into it.
      const lift = () => (stacked.matches ? top(left) - pad() * 2 : 0);
      gsap.to(left, {
        y: () => -lift(),
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${Math.max(1, lift())}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // The previews reach above and below the labels' cover bands, so the window
      // is clipped to the space between the labels at their split positions instead.
      const items = [...track.querySelectorAll('.proj-item')].map((a, i) => ({
        a, i,
        up: i % 2 === 0,
        img: a.querySelector('.proj-preview'),
        wire: a.querySelector('.proj-wire path'),
        dots: a.querySelectorAll('.proj-wire circle'),
        hx: 0, // hover tilt, degrees
        hy: 0,
      }));

      // Hover: the card leans towards the cursor, and settles back on leave.
      for (const it of items) {
        it.img.addEventListener('pointermove', (e) => {
          const r = it.img.getBoundingClientRect();
          gsap.to(it, {
            hx: ((e.clientY - r.top) / r.height - 0.5) * -24,
            hy: ((e.clientX - r.left) / r.width - 0.5) * 24,
            duration: 0.6, ease: 'power3.out', overwrite: 'auto',
          });
        });
        it.img.addEventListener('pointerleave', () => {
          gsap.to(it, { hx: 0, hy: 0, duration: 1.2, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
        });
      }
      let winW;
      let visRight;
      // Layout reads, cached so the per-frame loop below only writes.
      const measure = () => {
        winW = win.clientWidth;
        visRight = winW - sideR();
        gsap.set(win, { clipPath: `inset(0 ${sideR()}px 0 ${sideL()}px)` });
        const rise = Math.min(window.innerHeight * 0.1, 90); // name to preview, vertically
        for (const it of items) {
          it.left = it.a.parentElement.offsetLeft;
          it.w = it.a.offsetWidth;
          it.h = it.a.offsetHeight;
          it.pw = it.img.offsetWidth;
          it.ph = it.img.offsetHeight;
          // Resting spot of the preview, relative to the name. Up clears the index label.
          it.bx = it.up ? it.w * 0.35 : it.w * 0.05;
          it.by = it.up ? -(rise + it.ph + 30) : it.h + rise;
        }
      };
      measure();
      ScrollTrigger.addEventListener('refresh', measure);

      // Each frame: the preview drifts against the scroll (parallax) and bobs on its
      // own; the wire is redrawn between a point off the name and a point off the
      // preview. Coming in from the right, the wire draws out, then the preview appears.
      const GAP = 12; // px between a dot and the name or the preview
      const R = 3.5; // dot radius
      const ease = gsap.parseEase('power3.out');
      const clamp = gsap.utils.clamp(0, 1);
      // The wire bows against the track's motion, on a slightly loose spring, so it
      // trails when the scroll speeds up and swings back when it stops.
      const bendMax = gsap.utils.clamp(-80, 80);
      let lastTx = gsap.getProperty(track, 'x');
      let bend = 0;
      let bendV = 0;
      const tick = (time, deltaMs) => {
        const tx = gsap.getProperty(track, 'x');
        const dt = Math.min(deltaMs / 1000, 1 / 30) || 1 / 60;
        const target = bendMax(-(tx - lastTx) / dt * 0.06);
        lastTx = tx;
        bendV += ((target - bend) * 60 - bendV * 26) * dt;
        bend += bendV * dt;
        for (const it of items) {
          const x0 = tx + it.left; // item's left edge in the window
          const p = clamp((visRight - x0) / (winW * 0.35));
          const drift = ((x0 + it.w / 2) / winW - 0.5) * winW * 0.12;
          const seed = it.i * 2.1;
          const x = it.bx - drift + Math.sin(time * 0.7 + seed) * 6;
          const y = it.by + Math.cos(time * 0.9 + seed) * 8;

          const sx = it.w * 0.5;
          const sy = it.up ? -GAP : it.h + GAP;
          const ex = x + it.pw / 2;
          const ey = it.up ? y + it.ph + GAP : y - GAP;
          const drawn = ease(clamp(p / 0.6));
          const shown = ease(clamp((p - 0.45) / 0.55));

          // Each wire has a resting curve that breathes a little. The scroll bend adds to
          // it; bent the other way, it eases towards straight but never gets there.
          const side = it.up ? 1 : -1;
          const rest = 14 + Math.sin(time * 0.5 + seed) * 4;
          const u = side * bend;
          const curve = side * (u >= 0 ? rest + u : rest * Math.exp(u / rest));
          // Quadratic curve: the control point sits off the midpoint by twice the curve.
          const cx = (sx + ex) / 2 + curve * 2;
          const cy = (sy + ey) / 2;
          it.wire.setAttribute('d', `M${sx} ${sy}Q${cx} ${cy} ${ex} ${ey}`);
          it.wire.setAttribute('stroke-dashoffset', 1 - drawn);
          it.dots[0].setAttribute('cx', sx);
          it.dots[0].setAttribute('cy', sy);
          it.dots[0].setAttribute('r', R * ease(clamp(p * 6)));
          it.dots[1].setAttribute('cx', ex);
          it.dots[1].setAttribute('cy', ey);
          it.dots[1].setAttribute('r', R * shown);
          // 3D: turned towards the middle of the window, swung in on reveal, rocking
          // gently, plus the hover lean.
          const across = (x0 + it.w / 2) / winW - 0.5;
          gsap.set(it.img, {
            x, y,
            transformPerspective: 900,
            rotationY: across * -50 + (1 - shown) * -70 + it.hy,
            rotationX: Math.sin(time * 0.6 + seed) * 6 + it.hx,
            rotation: Math.sin(time * 0.5 + seed) * 1.5,
            scale: 0.85 + 0.15 * shown,
            autoAlpha: shown,
          });
        }
      };
      gsap.ticker.add(tick);

      return () => {
        ScrollTrigger.removeEventListener('refresh', measure);
        gsap.ticker.remove(tick);
      };
    }, stage.value);
  });
});

onBeforeUnmount(() => ctx?.revert());
</script>

<template>
  <section class="projects" id="projects" aria-labelledby="projects-title">
    <div class="proj-stage" ref="stage">
      <!-- The goo reveal is on the text, not the labels: their opaque cover bands would
           leave the filter no transparency to threshold, so it would only fade. -->
      <h2 class="proj-head" id="projects-title">
        <span class="proj-word"><span data-reveal="block">Work</span></span>
        <span class="proj-years"><span data-reveal="block">{{ years }}</span></span>
      </h2>
      <div class="proj-window">
        <ol class="proj-track">
          <li v-for="(project, i) in projects" :key="project.url">
            <a class="proj-item" :href="project.url" target="_blank" rel="noopener">
              <span class="proj-index">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="proj-name">{{ project.name }}</span>
              <svg class="proj-wire" aria-hidden="true"><path pathLength="1" /><circle /><circle /></svg>
              <img class="proj-preview" :src="project.preview" alt="" />
            </a>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Pulled up by half the stage, so the centred heading sits just below the text above. */
.projects { margin-top: calc(clamp(3rem, 8vw, 6rem) - 50svh); }
.proj-stage {
  position: relative; /* offsetParent for the heading */
  height: 100svh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 var(--pad);
  overflow: hidden;
}
.proj-head {
  position: relative; /* offsetParent for the labels' x targets */
  z-index: 2; /* above the track, also while the goo filter makes it a stacking context */
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(1.25rem, 2.5vw, 2.5rem);
  line-height: 0.9;
  text-transform: uppercase;
  white-space: nowrap;
}
.proj-head span { display: inline-block; }
/* The labels sit above the track and hide the names sliding underneath them,
   tall enough for the small index labels too. Only a band, not the full stage:
   on mobile the stage is pulled up into the hero and must not cover it. */
.proj-word, .proj-years {
  position: relative;
  z-index: 2;
  font-variant-numeric: tabular-nums;
}
.proj-word::before, .proj-years::before {
  content: '';
  position: absolute;
  inset: -6rem 0;
  z-index: -1;
  background: var(--bg);
}
.proj-word { padding-right: 0.15em; }
.proj-years { padding-left: 0.15em; }
/* Past the outer edges too, so sub-pixel gaps there never show a name. */
.proj-word::before { left: -1em; }
.proj-years::before { right: -1em; }

.proj-window {
  position: absolute;
  inset: 0 var(--pad);
  display: flex;
  align-items: center;
  overflow: hidden;
}
.proj-track {
  display: flex;
  gap: 8vw;
  width: max-content;
}
.proj-item {
  position: relative;
  display: block;
  text-decoration: none;
}
.proj-index {
  position: absolute;
  bottom: 100%;
  left: 0;
  padding-bottom: 0.75rem;
  font-size: 0.95rem;
  font-variant-numeric: tabular-nums;
}
.proj-name {
  font-family: var(--font-display);
  font-weight: 500;
  /* Small enough that the longest name fits between the two labels. */
  font-size: clamp(1rem, 5vw, 5rem);
  line-height: 0.9;
  white-space: nowrap;
  text-decoration: underline;
  text-decoration-thickness: 0.04em;
  text-underline-offset: 0.08em;
  text-decoration-color: transparent;
  transition: text-decoration-color 0.4s var(--ease);
}
.proj-item:hover .proj-name,
.proj-item:focus-visible .proj-name { text-decoration-color: currentColor; }

/* A wire off each name with a dot at both ends, a floating preview at the far end.
   Positions are set per frame from the script; both live in the item's coordinates. */
.proj-wire {
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  overflow: visible;
  pointer-events: none;
}
.proj-wire path { fill: none; stroke: currentColor; stroke-width: 1; stroke-dasharray: 1; }
.proj-wire circle { fill: currentColor; }
.proj-preview {
  position: absolute;
  top: 0;
  left: 0;
  display: block;
  width: clamp(8rem, 16vw, 14rem);
  aspect-ratio: 16 / 10;
  object-fit: cover;
  visibility: hidden; /* until the script places it */
  box-shadow: 0 1.5rem 3rem -1rem rgb(0 0 0 / 0.25);
}

/* Reduced motion: no pin, the heading above a plain list. */
/* Narrow screens: the labels move to the top and bottom (see STACKED in the script),
   so nothing slides under them and they need no cover bands. Names can be larger. */
@media (max-width: 640px) {
  .proj-word::before, .proj-years::before { display: none; }
  .proj-name { font-size: clamp(1rem, 9vw, 5rem); }
}

:global(.no-motion) .projects { margin-top: clamp(3rem, 8vw, 6rem); }
:global(.no-motion) .proj-stage {
  height: auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 3rem;
}
:global(.no-motion) .proj-window { position: static; }
:global(.no-motion) .proj-track { flex-direction: column; width: auto; gap: 2.5rem; }
:global(.no-motion) .proj-wire { display: none; }
:global(.no-motion) .proj-preview { position: static; visibility: visible; margin-top: 1rem; }
</style>
