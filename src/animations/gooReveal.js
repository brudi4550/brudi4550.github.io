import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Goo text reveal: each line sits behind an SVG filter that blurs it (feGaussianBlur)
// and then thresholds the alpha (feColorMatrix), so the letters condense out of blobs
// as the blur shrinks to 0. The threshold is relaxed at the end for normal anti-aliasing.
const SVG_NS = 'http://www.w3.org/2000/svg';
const BLUR = 50;
const alphaMatrix = (amp, off) => `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${amp} ${off}`;
let defs;
let count = 0;

function gooFilter(line) {
  if (!defs) {
    defs = document.createElementNS(SVG_NS, 'svg');
    defs.setAttribute('aria-hidden', 'true');
    defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;';
    document.body.prepend(defs);
  }
  const id = `goo-${count++}`;
  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.id = id;
  filter.setAttribute('x', '-25%');
  filter.setAttribute('y', '-25%');
  filter.setAttribute('width', '150%');
  filter.setAttribute('height', '150%');
  filter.setAttribute('color-interpolation-filters', 'sRGB');
  filter.innerHTML = `
    <feGaussianBlur in="SourceGraphic" stdDeviation="${BLUR}"></feGaussianBlur>
    <feColorMatrix mode="matrix" values="${alphaMatrix(20, -8)}"></feColorMatrix>`;
  defs.appendChild(filter);
  line.style.filter = `url(#${id})`;
  return filter;
}

// Returns a paused timeline that condenses each line out of its blur, `stagger` seconds apart,
// each taking `duration` seconds.
export function gooReveal(lines, onDone, stagger = 0.2, duration = 2.6) {
  lines = [...lines];
  const filters = lines.map(gooFilter);
  const tl = gsap.timeline({
    paused: true,
    onComplete: () => {
      filters.forEach((f) => f.remove());
      onDone?.();
    },
  });
  lines.forEach((line, i) => {
    const [blur, matrix] = filters[i].children;
    tl.to(blur, { attr: { stdDeviation: 0 }, duration, ease: 'quart.out' }, i * stagger);
    const fade = 0.8 * duration / 2.6;
    const a = { amp: 20, off: -8 };
    tl.to(a, {
      amp: 1, off: 0, duration: fade, ease: 'none',
      onUpdate: () => matrix.setAttribute('values', alphaMatrix(a.amp, a.off)),
      onComplete: () => { line.style.filter = ''; },
    }, `>-${fade}`);
  });
  return tl;
}

// Scroll reveal for [data-reveal]: goo the element in when scrolled to.
// "text" splits it into lines first; "block" goos it as one piece, for elements holding
// Vue components, which SplitText's revert (it resets innerHTML) would break.
// Each text line gets its own trigger, so lines goo in one by one as they scroll into view;
// lines entering together (fast scroll, or already in view) are still staggered.
export function initTextReveal(el) {
  let parts;
  let onDone;
  if (el.dataset.reveal === 'block') {
    parts = [el];
  } else {
    const split = SplitText.create(el, { type: 'lines' });
    parts = split.lines;
    // Revert to plain text once every line is in, so it rewraps on resize.
    let left = parts.length;
    onDone = () => { if (--left === 0) split.revert(); };
  }
  gsap.set(el, { visibility: 'visible' });

  parts.forEach((part) => {
    const tl = gooReveal([part], onDone, 0, SCROLL_DURATION);
    ScrollTrigger.create({
      trigger: part,
      start: 'top bottom',
      once: true,
      onEnter: () => gsap.delayedCall(nextDelay(), () => tl.play()),
    });
  });
}

// Scroll reveals goo in faster than the intro (2.6s).
const SCROLL_DURATION = 1.6;

// Delay before the next reveal: 0.2s, or later if another line was just queued.
const STAGGER = 0.2;
let nextAt = 0;
function nextDelay() {
  const now = gsap.ticker.time;
  nextAt = Math.max(now + STAGGER, nextAt + STAGGER);
  return nextAt - now;
}
