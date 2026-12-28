<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import { GPT2_STORY, LLAMA_STORY } from '../../../data/labs'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import LabStrip from '../labs/LabStrip.vue'
import LabStory from '../shared/LabStory.vue'

/** Two labs told day by day: first what happened, then the scores. Each one opens from its cell of the map and shrinks back into it. */
const props = defineProps<SceneRange>()

const scene = useScene([
  'map-one-done', // prelude: last picture of SeptemberScene
  'gpt2-open',
  'gpt2-baseline', // OpenAI's score
  'gpt2-experiments',
  'gpt2-experiments-score',
  'gpt2-flash-attention',
  'gpt2-flash-attention-score',
  'map-two-done',
  'llama-open',
  'llama-ahead',
  'llama-ahead-score',
  'llama-regained',
  'llama-regained-score',
  'llama-third',
  'llama-third-score',
  'llama-result',
  'llama-result-score',
  'map-three-done', // MidtermScene opens the last cell from here
], props)

const focus = scene.keyframes<number | null>({
  'map-one-done': null,
  'gpt2-open': 2,
  'map-two-done': null,
  'llama-open': 3,
  'map-three-done': null,
})
const done = scene.keyframes({ 'map-one-done': 1, 'map-two-done': 2, 'map-three-done': 3 })
const current = scene.keyframes({ 'map-one-done': 2, 'map-two-done': 3, 'map-three-done': 4 })

const gpt2Told = scene.keyframes({ 'map-one-done': 1, 'gpt2-experiments': 2, 'gpt2-flash-attention': 3 })
const llamaTold = scene.keyframes({ 'map-one-done': 1, 'llama-ahead': 2, 'llama-regained': 3, 'llama-third': 4, 'llama-result': 5 })
const gpt2Scored = scene.keyframes({ 'map-one-done': 1, 'gpt2-experiments-score': 2, 'gpt2-flash-attention-score': 3 })
const llamaScored = scene.keyframes({ 'map-one-done': 1, 'llama-ahead-score': 2, 'llama-regained-score': 3, 'llama-third-score': 4, 'llama-result-score': 5 })
</script>

<template>
  <SceneStage>
    <LabStrip :focus="focus" :done="done" :current="current">
      <template #cell-2>
        <Fade :show="scene.since('gpt2-open')">
          <LabStory :story="GPT2_STORY" :told="gpt2Told" :scored="gpt2Scored" :show-reference="scene.since('gpt2-baseline')" />
        </Fade>
      </template>
      <template #cell-3>
        <Fade :show="scene.since('llama-open')">
          <LabStory :story="LLAMA_STORY" :told="llamaTold" :scored="llamaScored" />
        </Fade>
      </template>
    </LabStrip>
  </SceneStage>
</template>
