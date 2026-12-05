import { gsap } from 'gsap';

// A square a bit wider than the body, centred on it in the mark's viewBox: the mark starts as this.
// Its bottom edge is exported so the intro can keep it level with the rule's tip.
export const SQUARE_BOTTOM = 438;
const RECT = `M156 138H456V${SQUARE_BOTTOM}H156Z`;

// Hero mark: the body morphs from a plain square into its silhouette, the eyes draw in,
// then the odor lines draw in.
// Paths are tagged with data-mark="..." in components/HeroMark.vue.
export function markReveal(svg) {
  const body = svg.querySelectorAll('[data-mark="body"]');
  const eyes = svg.querySelectorAll('[data-mark="eye"]');
  const lines = svg.querySelectorAll('[data-mark="line"]');

  gsap.set(eyes, { drawSVG: 0 });
  gsap.set(lines, { drawSVG: 0 });

  return gsap.timeline({ paused: true })
    .from(body, { morphSVG: RECT, duration: 1, ease: 'expo.inOut' })
    .to(eyes, { drawSVG: '100%', duration: 0.5, ease: 'power2.inOut', stagger: 0.1 })
    .to(lines, { drawSVG: '100%', duration: 0.8, ease: 'power2.inOut', stagger: 0.06 });
}
