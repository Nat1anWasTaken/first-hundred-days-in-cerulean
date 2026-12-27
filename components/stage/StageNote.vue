<script setup lang="ts">
import { MARGIN, STAGE } from './layout'

/** Small print at the bottom edge: 「示意」 on the right, sample size and seed on the left */
withDefaults(defineProps<{ side?: 'left' | 'right', show?: boolean }>(), { side: 'right', show: true })
</script>

<template>
  <text
    class="t-note muted"
    :class="{ end: side === 'right' }"
    :x="side === 'right' ? STAGE.width - MARGIN : MARGIN"
    :y="STAGE.height - 28"
    :style="{ opacity: show ? 1 : 0, transition: 'opacity 400ms ease' }"
  ><slot>示意</slot></text>
</template>
