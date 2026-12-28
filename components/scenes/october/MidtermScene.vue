<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import LabStrip from '../labs/LabStrip.vue'
import MidtermPicture from '../shared/MidtermPicture.vue'

/** The midterm project, opened from the last cell of the map. The recap zooms out from its result. */
const props = defineProps<SceneRange>()

const scene = useScene([
  'map-three-done', // prelude: last picture of LabsScene
  'techniques',
  'result',
], props)

const focus = scene.keyframes<number | null>({ 'map-three-done': null, 'techniques': 4 })
</script>

<template>
  <SceneStage>
    <LabStrip :focus="focus" :done="3" :current="4">
      <template #cell-4>
        <Fade :show="scene.since('techniques')">
          <MidtermPicture :result="scene.at('result')" />
        </Fade>
      </template>
    </LabStrip>
  </SceneStage>
</template>
