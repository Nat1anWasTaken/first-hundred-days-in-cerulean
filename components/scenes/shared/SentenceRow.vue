<script setup lang="ts">
import type { Sentence } from './sentences'
import { MARGIN } from '../../stage/layout'
import { TOKEN_SIZE, WENT } from './sentences'

/** One model reading one sentence. Arcs go into the slot; y = 0 is the text baseline. */
defineProps<{
  model: string
  color: string
  /** All heads this row ever shows, and the current one */
  heads: string[]
  head: string
  sentence: Sentence
  /** Fade everything after `went`: the model cannot see it yet */
  hideFuture?: boolean
}>()

const MODEL_NAME_Y = -26
const UNDERLINE_Y = 9
</script>

<template>
  <g>
    <text class="t-label model" :x="MARGIN" :y="MODEL_NAME_Y" :style="{ fill: color }">{{ model }}</text>
    <text
      v-for="name in heads" :key="name"
      class="t-heading head" :x="MARGIN" y="0" :style="{ fill: color, opacity: name === head ? 1 : 0 }"
    >{{ name }}</text>

    <text
      v-for="(token, i) in sentence.tokens" :key="i"
      class="middle token" :x="sentence.x[i]" y="0" :font-size="TOKEN_SIZE"
      :style="{ opacity: hideFuture && i > sentence.source ? 0.25 : 1 }"
    >{{ token }}</text>
    <line
      :x1="WENT.x - WENT.width / 2" :x2="WENT.x + WENT.width / 2" :y1="UNDERLINE_Y" :y2="UNDERLINE_Y"
      stroke="var(--google-ink)" stroke-width="2.5"
    />
    <slot />
  </g>
</template>

<style scoped>
.head,
.token {
  transition: opacity 300ms ease;
}
</style>
