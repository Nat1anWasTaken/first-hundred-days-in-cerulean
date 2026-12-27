<script setup lang="ts">
/** Fixed marker: the vectors under this lock do not change during training */
withDefaults(defineProps<{ x?: number, y?: number, size?: number }>(), { x: 0, y: 0, size: 26 })
</script>

<template>
  <g :transform="`translate(${x} ${y}) scale(${size / 26})`" role="img" aria-label="固定">
    <circle r="13" fill="var(--google-ink)" />
    <rect x="-5.5" y="-1.5" width="11" height="8" rx="1.8" fill="white" />
    <path d="M-3.4 -1.5V-4a3.4 3.4 0 0 1 6.8 0v2.5" fill="none" stroke="white" stroke-width="1.8" />
  </g>
</template>
