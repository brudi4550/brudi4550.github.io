import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { markReveal, SQUARE_BOTTOM } from './markReveal.js';
import { gooReveal, initTextReveal } from './gooReveal.js';

// Load sequence, over the already visible page: the two notes goo in as soon as it loads. Partway through,
// the rule, already about 1cm long, starts accelerating down. The corner counter starts counting while the
// rule draws down to 60% of the viewport, carrying the note at its tip. The mark, a plain square,
// hangs MARK_OFFSET above the rule's tip and is pulled down with it until it reaches its place. Then the
// square morphs into the mark and the name goos in; the counter reaches 100 as the name finishes, then fades.
// Scrolling is locked, and the text below waits, until it finishes.
const SPEED = 1.3; // plays the whole intro this many times faster than the timings below
const RULE_END = 0.80;
const LOAD = 3;
const LINE_GAP = 0.6; // seconds between lines gooing in, so each can be read before the next
const NOTES_HEAD = 1.2; // seconds into the notes' goo (2.6s in all) before the rule starts
const MARK_OFFSET = 0.20; // gap between the rule's tip and the square's bottom edge, in viewport heights
const RULE_START_PX = 38; // about 1cm of rule is already there before it starts drawing down
const RULE_GAP = 0.05; // gap above the rule, in viewport heights (top in components/PageRule.vue)
// The rule spans from RULE_GAP to the bottom of the viewport: the scaleY that puts its tip at `tip`
// (a fraction of the viewport height).
const ruleScale = (tip) => (tip - RULE_GAP) / (1 - RULE_GAP);

export function playIntro() {
  const lenis = new Lenis({ anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  gsap.set('.hero-mark', { autoAlpha: 0 });
  // Where the tip of the initial stub sits, as a fraction of the viewport height.
  const ruleStart = () => RULE_GAP + RULE_START_PX / window.innerHeight;
  gsap.set('.rule', { scaleY: ruleScale(ruleStart()), transformOrigin: 'top' });

  // The notes goo in straight away, all lines at once, without waiting for the fonts; the rest of the intro
  // starts NOTES_HEAD into their goo (and once the fonts are in).
  document.querySelectorAll('.hero-top-note, .hero-note').forEach((note) => {
    gooReveal(note.querySelectorAll('.hero-top-note-line, .hero-note-line'), null, 0).timeScale(SPEED).play();
  });
  const notesHead = new Promise((resolve) => gsap.delayedCall(NOTES_HEAD / SPEED, resolve));
  // The note starts at the stub's tip, so it is already there when the rule starts carrying it down.
  const noteStartY = () => window.innerHeight * (ruleStart() - RULE_END);
  gsap.set('.hero-note', { y: noteStartY });
  gsap.set('.hero-top-note, .hero-note', { visibility: 'visible' });

  Promise.all([document.fonts.ready, notesHead]).then(() => {
    const name = gooReveal(document.querySelectorAll('.hero-line'), null, LINE_GAP);
    gsap.set('.hero-name', { visibility: 'visible' });
    const markEl = document.querySelector('.hero-mark');
    const mark = markReveal(markEl);
    // Where the square's bottom edge rests, in px from the top of the viewport.
    const box = markEl.getBoundingClientRect();
    const squareBottom = box.top + box.height * SQUARE_BOTTOM / markEl.viewBox.baseVal.height;
    // The square's bottom edge rides MARK_OFFSET above the rule's tip.
    const trail = { v: ruleStart() };
    const followRule = () => {
      gsap.set(markEl, { y: Math.min(0, window.innerHeight * (trail.v - MARK_OFFSET) - squareBottom) });
    };
    followRule();
    gsap.set(markEl, { autoAlpha: 1 });
    const counter = document.querySelector('.loader-count');
    const count = { v: 0 };
    const NAME_AT = LOAD + 1.2; // when the name starts gooing in
    const nameDone = NAME_AT + name.duration(); // the counter reaches 100 just as the name finishes

    // Scroll reveals are only armed once the dayline starts, so text already in view
    // waits for the mark and the name instead of gooing in alongside them.
    gsap.timeline({ onComplete: () => lenis.start() }).timeScale(SPEED)
      .to(count, {
        v: 100, duration: nameDone, ease: 'power2.inOut',
        onUpdate: () => { counter.textContent = Math.round(count.v); },
      }, 0)
      .to('.rule', { scaleY: ruleScale(RULE_END), duration: LOAD, ease: 'power2.inOut' }, 0)
      .to(trail, { v: RULE_END, duration: LOAD, ease: 'power2.inOut', onUpdate: followRule }, 0)
      .to('.hero-note', { y: 0, duration: LOAD, ease: 'power2.inOut' }, 0)
      .addLabel('loaded', LOAD)
      // One thing after the other: the mark, then the name, then the dayline.
      .add(mark.play(), 'loaded')
      .add(name.play(), NAME_AT)
      .to('.loader', { autoAlpha: 0, duration: 0.4 }, nameDone)
      .addLabel('dayline', 'loaded+=3')
      .set('.dayline', { visibility: 'visible' }, 'dayline')
      .call(() => document.querySelectorAll('[data-reveal]').forEach(initTextReveal), null, 'dayline')
      .from('.dayline-tick', { scaleX: 0, transformOrigin: 'left', duration: 0.6, stagger: 0.03, ease: 'power2.out' }, 'dayline')
      .from('.dayline-label, .dayline-now', { autoAlpha: 0, duration: 0.6 }, 'dayline+=0.4');
  });
}
