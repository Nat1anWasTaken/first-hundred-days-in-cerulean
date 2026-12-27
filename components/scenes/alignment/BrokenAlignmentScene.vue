<script setup lang="ts">
import { useScene } from '../../../composables/useScene'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import BrokenAlignmentPicture from '../shared/BrokenAlignmentPicture.vue'
import { TABLE_ONLY } from './tableOnly'

/** Without mask and lock, the gradient reaches the row of 「書」 */
const STEPS = [
  'opening', // prelude: <OpeningPicture :part="2" />
  'answer-is-book',
  'shu-is-candidate',
  'unlock',
  'gradient-reaches-shu',
  'table-only',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)
</script>

<template>
  <SceneStage>
    <BrokenAlignmentPicture
      v-bind="scene.since('table-only') ? TABLE_ONLY : {}"
      :masked="!scene.since('shu-is-candidate')"
      :pinned="!scene.since('unlock')"
      :answer="scene.within('answer-is-book', 'gradient-reaches-shu')"
      :gradient="scene.at('gradient-reaches-shu') ? 'table' : 'none'"
      :trained="scene.since('gradient-reaches-shu')"
    />
    <StageNote />
  </SceneStage>
</template>
