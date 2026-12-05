<script setup>
import { onMounted } from 'vue';
import PageLoader from './components/PageLoader.vue';
import HeroSection from './components/HeroSection.vue';
import AboutSection from './components/AboutSection.vue';
import PathSection from './components/PathSection.vue';
import ProjectsSection from './components/ProjectsSection.vue';
import SiteFooter from './components/SiteFooter.vue';
import { playIntro } from './animations/intro.js';

// The intro animates elements across several components, so it is started here
// once the whole page is in the DOM.
onMounted(() => {
  if (!document.documentElement.classList.contains('no-motion')) playIntro();
});
</script>

<template>
  <PageLoader />

  <main id="top">
    <HeroSection />
    <AboutSection />
    <ProjectsSection />
  </main>

  <SiteFooter />
</template>
