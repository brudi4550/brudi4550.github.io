<!--
  Wrap any content (text, image, svg); while the mouse is over it, `src` floats beside the cursor.
  `placement` says which side of the cursor: center (default), top, bottom, left, right,
  top-left, top-right, bottom-left, bottom-right.
  <HoverImage src="/photo.jpg" placement="top-right">some text</HoverImage>
-->
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { gsap } from 'gsap';

const props = defineProps({
  src: { type: String, required: true },
  width: { type: String, default: '16rem' },
  placement: { type: String, default: 'center' },
});

const GAP = 24; // px between the cursor and the image when it is placed to a side

// -1, 0 or 1 per axis: which side of the cursor the image sits on.
const dirX = props.placement.includes('left') ? -1 : props.placement.includes('right') ? 1 : 0;
const dirY = props.placement.includes('top') ? -1 : props.placement.includes('bottom') ? 1 : 0;
const offX = dirX * GAP;
const offY = dirY * GAP;

const img = ref(null);
let moveX;
let moveY;
let shown = false;

onMounted(() => {
  gsap.set(img.value, {
    xPercent: (dirX - 1) * 50, // left -100, center -50, right 0
    yPercent: (dirY - 1) * 50,
    // Grow out of the corner nearest the cursor.
    transformOrigin: `${(1 - dirX) * 50}% ${(1 - dirY) * 50}%`,
    autoAlpha: 0,
    scale: 0.8,
  });
  moveX = gsap.quickTo(img.value, 'x', { duration: 0.5, ease: 'power3' });
  moveY = gsap.quickTo(img.value, 'y', { duration: 0.5, ease: 'power3' });
  window.addEventListener('scroll', hide, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', hide);
});

function show() {
  shown = true;
  gsap.to(img.value, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
}

function hide() {
  if (!shown) return;
  shown = false;
  gsap.to(img.value, { autoAlpha: 0, scale: 0.8, duration: 0.3, ease: 'power3.in', overwrite: 'auto' });
}

function enter(e) {
  if (e.pointerType !== 'mouse') return;
  // Start at the cursor so the image doesn't fly in from its last position.
  moveX(e.clientX + offX, e.clientX + offX);
  moveY(e.clientY + offY, e.clientY + offY);
  show();
}

function move(e) {
  if (e.pointerType !== 'mouse') return;
  moveX(e.clientX + offX);
  moveY(e.clientY + offY);
}

function leave(e) {
  if (e.pointerType === 'mouse') hide();
}
</script>

<template>
  <span
    class="hover-image"
    @pointerenter="enter" @pointermove="move" @pointerleave="leave"
  ><slot /></span>
  <Teleport to="body">
    <img ref="img" class="hover-image-float" :src="props.src" alt="" aria-hidden="true" :style="{ width: props.width }" />
  </Teleport>
</template>

<style scoped>
.hover-image { display: inline-block; }
.hover-image-float {
  position: fixed;
  top: 0;
  left: 0;
  z-index: -1; /* behind all page content, above the body background */
  height: auto;
  pointer-events: none;
  visibility: hidden;
}
</style>
