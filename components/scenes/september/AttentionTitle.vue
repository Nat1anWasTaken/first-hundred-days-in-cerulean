<script lang="ts">
/** Baseline, shared with the note on the right */
export const TITLE_Y = 68
</script>

<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { MARGIN } from '../../stage/layout'

/** 「What Does … Look At?」: only the model name changes */
const props = defineProps<{ model: 'BERT' | 'GPT-2' }>()

/** Measured with the `.t-title` style; adjust when its size or spacing changes */
const NAME_X = MARGIN + 161
/** Start of 「Look At?」, right after each name */
const TAIL_X = { 'BERT': NAME_X + 79, 'GPT-2': NAME_X + 92 }

const tailX = useTween(() => TAIL_X[props.model], { duration: DURATION.fade })
</script>

<template>
  <g>
    <text class="t-title" :x="MARGIN" :y="TITLE_Y">What Does</text>
    <text class="t-title name" :x="NAME_X" :y="TITLE_Y" :style="{ fill: 'var(--model-bert)', opacity: model === 'BERT' ? 1 : 0 }">BERT</text>
    <text class="t-title name" :x="NAME_X" :y="TITLE_Y" :style="{ fill: 'var(--model-gpt2)', opacity: model === 'GPT-2' ? 1 : 0 }">GPT-2</text>
    <text class="t-title" :x="tailX" :y="TITLE_Y">Look At?</text>
  </g>
</template>

<style scoped>
.name {
  transition: opacity var(--motion-fade) ease;
}
</style>
