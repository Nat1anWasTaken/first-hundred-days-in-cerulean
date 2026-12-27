<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import OpeningPicture from '../shared/OpeningPicture.vue'

/** ① → ② The shuffled pairing shrinks into the first cell, the second one opens */
const STEPS = [
  'pairing-only', // prelude: last picture of PairingScene
  'overview',
  'part-two', // postlude: BrokenAlignmentScene, where stepping back starts from
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const focus = scene.keyframes<1 | 2 | null>({ 'pairing-only': 1, 'overview': null, 'part-two': 2 })
</script>

<template>
  <SceneStage>
    <Filmstrip :focus="focus" :done="1" :current="2">
      <template #cell-2>
        <Fade :show="scene.since('part-two')" :duration="DURATION.base">
          <OpeningPicture :part="2" />
        </Fade>
      </template>
    </Filmstrip>
    <StageNote :show="!scene.at('overview')" />
  </SceneStage>
</template>
