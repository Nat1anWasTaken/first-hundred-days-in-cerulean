<script setup lang="ts">
import type { RowStates } from './continuationRows'
import { useScene } from '../../../composables/useScene'
import ResearchQuestion from '../shared/ResearchQuestion.vue'
import SceneStage from '../../stage/SceneStage.vue'
import ContinuationChart from './ContinuationChart.vue'
import { LAST_RESULT, NO_ROWS, TABLE_LAYOUT } from './continuationRows'
import MethodNote from './MethodNote.vue'

/** The measured continuations, then back to the question of November 20 */
const STEPS = [
  'empty-chart', // prelude: end of HalfSentenceScene
  'four-rows',
  'four-before',
  'four-after',
  'qwen-before',
  'qwen-after',
  'english-row',
  'english-before',
  'english-after',
  'same-embedding',
  'english-alone',
  'question',
  'usable',
  'result-stays',
] as const
const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const four = (state: 'label' | 'before' | 'after') => ({ ...NO_ROWS, four: state, fourSeed43: state })
const all: RowStates = { four: 'after', fourSeed43: 'after', qwen: 'after', english: 'after' }

const rows = scene.keyframes<RowStates>({
  'empty-chart': NO_ROWS,
  'four-rows': four('label'),
  'four-before': four('before'),
  'four-after': four('after'),
  'qwen-before': { ...four('after'), qwen: 'before' },
  'qwen-after': { ...all, english: 'hidden' },
  'english-row': { ...all, english: 'label' },
  'english-before': { ...all, english: 'before' },
  'english-after': all,
  'same-embedding': { ...all, fourSeed43: 'hidden', qwen: 'hidden' },
  'english-alone': LAST_RESULT.rows,
})
const slots = scene.keyframes<Record<string, number>>({
  'empty-chart': {},
  'same-embedding': { four: 0.5, english: 2.5 },
  'english-alone': LAST_RESULT.slots,
})
const axisSlots = scene.keyframes({ 'empty-chart': TABLE_LAYOUT.slots, 'english-alone': LAST_RESULT.axisSlots })

/** The last row makes room for the question and returns to the middle */
const BELOW_QUESTION = 368
const y = scene.keyframes({
  'empty-chart': TABLE_LAYOUT.y,
  'english-alone': LAST_RESULT.y,
  'question': BELOW_QUESTION,
  'result-stays': LAST_RESULT.y,
})
</script>

<template>
  <SceneStage>
    <ContinuationChart :rows="rows" :slots="slots" :y="y" :axis-slots="axisSlots" :show-sources="scene.at('same-embedding')" />
    <MethodNote />
    <ResearchQuestion :y="124" :show="scene.within('question', 'usable')" :emphasis="scene.since('usable')" />
  </SceneStage>
</template>
