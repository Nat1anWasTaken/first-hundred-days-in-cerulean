<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import BrokenAlignmentPicture from '../shared/BrokenAlignmentPicture.vue'
import { TABLE_ONLY } from './tableOnly'

/** ② The second cell opens. Without mask and lock, the gradient reaches the row of 「書」 */
const STEPS = [
  'filmstrip', // prelude: last picture of PairingFilmstripScene
  'opening', // equals <OpeningPicture :part="2" />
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
    <!-- The camera stays in the cell, where cell and slide coordinates are equal -->
    <Filmstrip :done="1" :current="2" :focus="scene.since('opening') ? 2 : null">
      <template #cell-2>
        <Fade :show="scene.since('opening')" :duration="DURATION.base">
          <BrokenAlignmentPicture
            v-bind="scene.since('table-only') ? TABLE_ONLY : {}"
            :masked="!scene.since('shu-is-candidate')"
            :pinned="!scene.since('unlock')"
            :answer="scene.within('answer-is-book', 'gradient-reaches-shu')"
            :gradient="scene.at('gradient-reaches-shu') ? 'table' : 'none'"
            :trained="scene.since('gradient-reaches-shu')"
          />
        </Fade>
      </template>
    </Filmstrip>

    <StageNote :show="scene.since('opening')" />
  </SceneStage>
</template>
