<script setup lang="ts">
import type { PromptLayout, Source } from '../shared/PromptPair.vue'
import type { CenteredPoint } from './CenteredEnglishChart.vue'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { FLORES_PAIRS } from '../../../data/geometry'
import { ENGLISH_WORDS } from '../../../data/prompts'
import Filmstrip from '../../geometry/Filmstrip.vue'
import { FILM_PICTURES } from '../../geometry/filmstrip'
import PointClouds from '../../geometry/PointClouds.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import { SCAN_PACE, scanTimes } from '../shared/promptScan'
import PromptPair from '../shared/PromptPair.vue'
import CenteredEnglishChart from './CenteredEnglishChart.vue'

/** Does the centred model get more out of a Chinese sentence? Ends on the filmstrip. */
const STEPS = [
  'pair-moved', // prelude: last picture of FrequencyScene
  'prompt',
  'scan',
  'empty-chart',
  'before-scores',
  'after-correct',
  'after-unrelated',
  'compare-distances',
  'centers-coincide',
  'filmstrip',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** The prompt unfolds from the point of 「書」 */
const SHU = { x: 686, y: 170 }
const unfolded = scene.tween({ 'pair-moved': 0.08, 'prompt': 1 }, { duration: DURATION.move })

const scanned = scene.beats('scan', scanTimes(200, SCAN_PACE.centered))
const cursor = computed(() => scene.since('empty-chart') ? ENGLISH_WORDS.length : scanned.value - 1)

const layout = scene.keyframes<PromptLayout>({ 'pair-moved': 'single', 'empty-chart': 'line' })
/** The source sentence he is talking about */
const source = scene.keyframes<Source>({
  'pair-moved': 'correct',
  'after-unrelated': 'unrelated',
})
/** The upper number of the first column, then the lower one */
const firstColumn = scene.beats('before-scores', [0, 600])
const laterPoints = scene.keyframes<CenteredPoint[]>({
  'pair-moved': [],
  'after-correct': ['after-correct'],
  'after-unrelated': ['after-correct', 'after-unrelated'],
})
const points = computed<CenteredPoint[]>(() => [
  ...(['before-unrelated', 'before-correct'] as const).slice(0, firstColumn.value),
  ...laterPoints.value,
])

const focus = scene.keyframes<4 | null>({ 'pair-moved': 4, 'filmstrip': null })

/** The closing picture shows the move once more */
const movedAgain = scene.beats('centers-coincide', [600])
</script>

<template>
  <SceneStage>
    <Fade :show="scene.at('pair-moved')">
      <PointClouds :shift="1" show-distance show-book-link />
    </Fade>
    <Fade :show="scene.within('empty-chart', 'compare-distances')" :delay="300">
      <CenteredEnglishChart :points="points" :show-gaps="scene.since('compare-distances')" />
    </Fade>
    <Fade :show="scene.since('centers-coincide')" :delay="200">
      <Filmstrip :done="4" :focus="focus">
        <!-- Equal to FilmPicture 4 once the cloud has moved -->
        <template #cell-4>
          <PointClouds v-bind="FILM_PICTURES.centering" :shift="movedAgain" show-distance />
        </template>
      </Filmstrip>
    </Fade>

    <StageNote :show="scene.within('pair-moved', 'scan') || scene.at('centers-coincide')" />
    <StageNote side="left" :show="scene.at('pair-moved')">點越大，出現越多次</StageNote>
    <StageNote side="left" :show="scene.within('empty-chart', 'compare-distances')">
      自訓 Embedding · seed 42 · FLORES+ {{ FLORES_PAIRS.toLocaleString('en') }} 組
    </StageNote>

    <template #html>
      <div class="unfolding" :style="{ transform: `scale(${unfolded})`, transformOrigin: `${SHU.x}px ${SHU.y}px` }">
        <PromptPair
          :layout="layout"
          :show="scene.within('prompt', 'compare-distances')"
          :source="source"
          :cursor="cursor"
        />
      </div>
    </template>
  </SceneStage>
</template>

<style scoped>
.unfolding {
  position: absolute;
  inset: 0;
}
</style>
