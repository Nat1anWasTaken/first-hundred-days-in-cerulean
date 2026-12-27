<script setup lang="ts">
/**
 * The unit after a chart heading. `show` it in the same step as the first
 * number, never on a still empty chart. Opacity has no effect on a tspan, so
 * the fill fades.
 */
defineProps<{ show: boolean }>()
</script>

<template>
  <tspan
    class="t-label muted"
    :style="{ fillOpacity: show ? 1 : 0, transition: 'fill-opacity var(--motion-fade) ease' }"
    :aria-hidden="show ? undefined : true"
  ><slot /></tspan>
</template>
