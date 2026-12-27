<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import OpeningPicture from '../shared/OpeningPicture.vue'

/** ② → ③ The two arrows shrink into the second cell, the third one opens */
const STEPS = [
  'arrows-return', // prelude: last picture of DecompositionScene
  'filmstrip',
  'part-three', // postlude: EnglishOnlyScene, where stepping back starts from
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const focus = scene.keyframes<2 | 3 | null>({ 'arrows-return': 2, 'filmstrip': null, 'part-three': 3 })
</script>

<template>
  <SceneStage>
    <Filmstrip :done="2" :current="3" :focus="focus">
      <template #cell-3>
        <Fade :show="scene.at('part-three')" :duration="DURATION.base">
          <OpeningPicture :part="3" />
        </Fade>
      </template>
    </Filmstrip>
    <StageNote :show="scene.at('arrows-return')" />
  </SceneStage>
</template>
