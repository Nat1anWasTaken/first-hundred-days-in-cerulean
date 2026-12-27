<script setup lang="ts">
import { MARGIN } from '../../stage/layout'

/** What the first weeks were spent on */
defineProps<{
  /** Highlight Self-Attention */
  lit?: boolean
}>()

const FIRST_Y = 176
const ROW_HEIGHT = 96
const TERM_OFFSET = 32

const topics = [
  { label: '文字處理', terms: ['Tokenizer'] },
  { label: '模型架構', terms: ['Embedding', 'Self-Attention'] },
  { label: '模型訓練', terms: ['Optimizer'] },
]
</script>

<template>
  <g v-for="(topic, i) in topics" :key="topic.label">
    <text class="t-label muted" :x="MARGIN" :y="FIRST_Y + i * ROW_HEIGHT">{{ topic.label }}</text>
    <text class="t-heading" :x="MARGIN" :y="FIRST_Y + i * ROW_HEIGHT + TERM_OFFSET">
      <template v-for="(term, j) in topic.terms" :key="term">
        <tspan v-if="j > 0" class="separator">、</tspan>
        <tspan class="term" :class="{ lit: lit && term === 'Self-Attention' }">{{ term }}</tspan>
      </template>
    </text>
  </g>
</template>

<style scoped>
.separator {
  fill: var(--google-muted);
}

.term {
  transition: fill var(--motion-fade) ease;
}

.term.lit {
  fill: var(--model-gpt2);
}
</style>
