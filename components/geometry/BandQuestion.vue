<script setup lang="ts">
import { computed } from 'vue'

/** Bracket under some segments of a ProbabilityBand and a question about them (default slot) */
const props = withDefaults(defineProps<{
  /** From the slot of ProbabilityBand */
  visible: { id: string, left: number, width: number }[]
  /** Neighbouring segments to mark */
  ids: string[]
  /** Height of the band */
  bandHeight: number
  /** Bracket to baseline of the question */
  gap?: number
  color?: string
  /** Centre the question below the bracket instead of starting at its left end */
  centered?: boolean
}>(), { gap: 48, color: 'var(--lang-zh)' })

const marked = computed(() => props.visible.filter(s => props.ids.includes(s.id)))
const from = computed(() => marked.value[0].left + 2)
const to = computed(() => {
  const last = marked.value[marked.value.length - 1]
  return last.left + last.width - 2
})
const y = computed(() => props.bandHeight + 12)
</script>

<template>
  <g>
    <path :d="`M${from} ${y}v10H${to}v-10`" fill="none" :stroke="color" stroke-width="2.5" />
    <text class="t-heading" :class="{ middle: centered }" :x="centered ? (from + to) / 2 : from" :y="y + gap"><slot /></text>
  </g>
</template>
