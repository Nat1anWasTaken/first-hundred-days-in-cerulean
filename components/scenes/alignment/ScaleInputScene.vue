<script setup lang="ts">
import { useScene } from '../../../composables/useScene'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import EnglishDamage from './EnglishDamage.vue'
import ScaledModel from './ScaledModel.vue'
import VectorGroups from './VectorGroups.vue'

/** Why only the input is scaled up: the same table also scores the next token */
const STEPS = [
  'scale-of-groups', // prelude: last picture of ArrowLengthScene
  'read-from-table',
  'predict-with-table',
  'both-ends-longer',
  'english-gets-worse',
  'both-ends-restored',
  'only-reading-longer',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** The original band is seen first, then it changes */
const damage = scene.beats('english-gets-worse', [900])
</script>

<template>
  <SceneStage>
    <VectorGroups :show="scene.at('scale-of-groups')" />
    <ScaledModel
      :show="scene.since('read-from-table')"
      :show-predicting="scene.since('predict-with-table')"
      :long-reading="scene.within('both-ends-longer', 'english-gets-worse') || scene.since('only-reading-longer')"
      :long-predicting="scene.within('both-ends-longer', 'english-gets-worse')"
    />
    <EnglishDamage :show="scene.at('english-gets-worse')" :scaled="scene.at('english-gets-worse') && damage > 0" />
    <StageNote>{{ scene.at('scale-of-groups') ? '箭頭為示意' : '示意' }}</StageNote>
  </SceneStage>
</template>
