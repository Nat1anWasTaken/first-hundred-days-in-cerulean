<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import SceneStage from '../../stage/SceneStage.vue'
import PriorWorkPicture, { PRIOR_WORK_STEPS } from './PriorWorkPicture.vue'

/** Separately learned and aligned word vectors, next to our one shared table */
const props = defineProps<SceneRange>()
const scene = useScene(PRIOR_WORK_STEPS, props)
</script>

<template>
  <SceneStage>
    <PriorWorkPicture :step="scene.step.value" />
  </SceneStage>
</template>
