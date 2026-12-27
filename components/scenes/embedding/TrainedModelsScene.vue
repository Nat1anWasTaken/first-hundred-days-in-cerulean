<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import { FLORES_LABEL } from '../../../data/geometry'
import { BOOK_INDEX } from '../../../data/prompts'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import PromptPair from '../shared/PromptPair.vue'
import TrainedModels from './TrainedModels.vue'

/** How the two models of the first experiment were trained, before their results */
const STEPS = [
  'score-title', // prelude: last picture of PromptScene
  'multilingual',
  'keep-table',
  'new-transformer', // randomly initialised
  'train',
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

/** The new Transformer is only marked as trained after its data has arrived */
const trainingBeats = scene.beats('train', [900])
</script>

<template>
  <SceneStage>
    <TrainedModels
      :show="scene.since('multilingual')"
      :table-kept="scene.since('keep-table')"
      :new-transformer="scene.since('new-transformer')"
      :fed="scene.since('train')"
      :trained="scene.since('train') && trainingBeats > 0"
    />
    <StageNote />
    <StageNote side="left" :show="scene.at('score-title')">{{ FLORES_LABEL }}</StageNote>
    <template #html>
      <PromptPair
        layout="columns"
        :show="scene.at('score-title')"
        :cursor="BOOK_INDEX"
        :show-unrelated-name="scene.at('score-title')"
        :show-correct-name="scene.at('score-title')"
        :show-title="scene.at('score-title')"
      />
    </template>
  </SceneStage>
</template>
