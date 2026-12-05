<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

// Live local time in Linz.
const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Vienna', hour: '2-digit', minute: '2-digit', second: '2-digit',
});

const now = ref(format.format(new Date()));
let timer;
onMounted(() => { timer = setInterval(() => { now.value = format.format(new Date()); }, 1000); });
onUnmounted(() => clearInterval(timer));
</script>

<template>
  <time>{{ now }}</time>
</template>
