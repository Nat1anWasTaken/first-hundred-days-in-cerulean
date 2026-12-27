<script setup lang="ts">
import type { TimelineNode } from '../../../data/timeline'
import { computed } from 'vue'
import { AXIS } from '../shared/timeAxis'
import { isAbove, STOP, stopBaselines } from './timelineLayout'

/** One stop on the time line: dot, short leader and its text */
const props = withDefaults(defineProps<{
  node: TimelineNode
  order: number
  x: number
  /** Brightness of the whole stop */
  opacity?: number
  showText?: boolean
  /** Off when the scene draws the title itself */
  ownTitle?: boolean
  delay?: number
}>(), { opacity: 1, showText: true, ownTitle: true, delay: 0 })

const baselines = computed(() => stopBaselines(props.order))
const leaderEnd = computed(() => AXIS.y + (isAbove(props.order) ? -STOP.leader : STOP.leader))
const fade = computed(() => ({
  transition: 'opacity 500ms ease',
  transitionDelay: `calc(var(--forward, 1) * ${props.delay}ms)`,
}))
</script>

<template>
  <g :style="{ opacity, ...fade }">
    <line :x1="x" :x2="x" :y1="AXIS.y" :y2="leaderEnd" stroke="var(--google-gray)" />
    <circle :cx="x" :cy="AXIS.y" r="5" fill="var(--google-ink)" />
    <g :style="{ opacity: showText ? 1 : 0, ...fade }">
      <text class="t-note muted label" :x="x" :y="baselines.label">{{ node.label }}</text>
      <template v-if="ownTitle">
        <text v-for="(line, i) in node.title" :key="line" class="title" :x="x" :y="baselines.title[i]" :font-size="STOP.titleSize">{{ line }}</text>
      </template>
      <text v-for="(line, i) in node.work" :key="line" class="t-note muted" :x="x" :y="baselines.work[i]">{{ line }}</text>
    </g>
  </g>
</template>

<style scoped>
.label {
  font-weight: 500;
}

.title {
  font-weight: 600;
  letter-spacing: -0.02em;
}
</style>
