<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { fakeFrenchFull } from '../../../data/geometry'
import ArrowPair from '../../geometry/ArrowPair.vue'
import { FILM_PICTURES } from '../../geometry/filmstrip'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import OpeningPicture from '../shared/OpeningPicture.vue'
import CandidateBand from './CandidateBand.vue'
import DifferenceChart from '../shared/DifferenceChart.vue'

/** End of part 2: back to the two arrows, out to the filmstrip, into part 3 */
const STEPS = [
  'parts-joined', // prelude: last picture of DecompositionScene
  'arrows-return',
  'filmstrip',
  'part-three',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const { arrows } = FILM_PICTURES

/** Both arrows start on one circle, then the circle leaves and the lengths return */
const release = scene.beats('arrows-return', [1200])
const isOnCircle = computed(() => release.value === 0)

const focus = scene.keyframes<2 | 3 | null>({ 'parts-joined': 2, 'filmstrip': null, 'part-three': 3 })
</script>

<template>
  <SceneStage>
    <CandidateBand :show="scene.at('parts-joined')" size="raised" dim />
    <DifferenceChart
      :show="scene.at('parts-joined')"
      title="只改方向 − 固定 Embedding"
      :difference="fakeFrenchFull.difference"
      color="var(--lang-fake-fr)"
      show-language show-within-language joined />
    <Filmstrip :done="2" :current="3" :focus="focus">
      <template #cell-2>
        <Fade :show="scene.since('arrows-return')" :delay="350">
          <ArrowPair
            v-bind="arrows"
            :book-length="isOnCircle ? arrows.shuLength : arrows.bookLength"
            :circle="isOnCircle ? arrows.shuLength : 0"
            show-angle
          />
        </Fade>
      </template>
      <template #cell-3>
        <Fade :show="scene.at('part-three')" :duration="DURATION.base" :delay="300">
          <OpeningPicture :part="3" />
        </Fade>
      </template>
    </Filmstrip>
    <StageNote :show="scene.within('parts-joined', 'arrows-return')">{{ scene.at('parts-joined') ? '機率為示意' : '示意' }}</StageNote>
    <StageNote side="left" :show="scene.at('parts-joined')">seed 42</StageNote>
  </SceneStage>
</template>
