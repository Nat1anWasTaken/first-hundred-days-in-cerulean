<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import OpeningPicture from '../shared/OpeningPicture.vue'

/** ③ → ④: back to the model that the embedding came from */
const STEPS = [
  'two-bands', // prelude: last picture of EnglishOnlyScene
  'overview',
  'source-model', // postlude: BorrowedModelsScene, where stepping back starts from
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const focus = scene.keyframes<3 | 4 | null>({ 'two-bands': 3, 'overview': null, 'source-model': 4 })
</script>

<template>
  <SceneStage>
    <Filmstrip :focus="focus" :done="3" :current="4">
      <template #cell-4>
        <Fade :show="scene.since('source-model')" :duration="DURATION.base">
          <OpeningPicture :part="4" />
        </Fade>
      </template>
    </Filmstrip>
  </SceneStage>
</template>
