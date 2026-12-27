<script setup lang="ts">
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { fakeFrenchFull } from '../../../data/geometry'
import ArrowPair from '../../geometry/ArrowPair.vue'
import { FILM_PICTURES } from '../../geometry/filmstrip'
import Filmstrip from '../../geometry/Filmstrip.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import DifferenceChart from '../shared/DifferenceChart.vue'
import CandidateBand from './CandidateBand.vue'
import FakeFrenchChart from './FakeFrenchChart.vue'
import TaskSentence from './TaskSentence.vue'

/** The overall error hides the difference: two parts that almost cancel out. Ends on the two arrows. */
const STEPS = [
  'compare-rows', // prelude: last picture of DirectionOnlyScene
  'cost-of-shuffling',
  'full-vocabulary',
  'overall-scores',
  'overall-gap',
  'share-of-fake-french',
  'share-within',
  'language-improves',
  'within-gets-worse',
  'parts-joined',
  'arrows-return', // equals <FilmPicture :part="2" />
  'overview', // postlude: FilmTwoScene, where stepping back starts from
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** Both arrows start on one circle, then the circle leaves and the lengths return */
const { arrows } = FILM_PICTURES
const release = scene.beats('arrows-return', [1200])
const isOnCircle = computed(() => !scene.since('arrows-return') || release.value === 0)

/** The candidates are first only Fake-French, then the whole vocabulary */
const widen = scene.beats('full-vocabulary', [800])
const size = scene.keyframes<'strip' | 'open' | 'raised'>({
  'compare-rows': 'strip',
  'share-of-fake-french': 'open',
  'language-improves': 'raised',
})
const marked = scene.keyframes<'language' | 'candidate' | undefined>({
  'compare-rows': undefined,
  'share-of-fake-french': 'language',
  'share-within': 'candidate',
  'language-improves': 'language',
  'within-gets-worse': 'candidate',
  'parts-joined': undefined,
})
</script>

<template>
  <SceneStage>
    <TaskSentence language="fakeFrench" :show="!scene.since('full-vocabulary')" />
    <FakeFrenchChart
      :show="!scene.since('share-of-fake-french')"
      :mark-shuffle="scene.at('cost-of-shuffling')"
      :full-vocabulary="scene.since('full-vocabulary')"
      :show-overall="scene.since('overall-scores')"
      :show-gap="scene.since('overall-gap')"
    />
    <CandidateBand
      :show="scene.within('full-vocabulary', 'parts-joined')"
      :size="size"
      :dim="scene.since('parts-joined')"
      :within-fake-french="widen === 0 || marked === 'candidate'"
      :marked="marked"
    />
    <DifferenceChart
      :show="scene.within('language-improves', 'parts-joined')"
      title="只改方向 − 固定 Embedding"
      :difference="fakeFrenchFull.difference"
      color="var(--lang-fake-fr)"
      :show-language="scene.since('language-improves')"
      :show-within-language="scene.since('within-gets-worse')"
      :joined="scene.since('parts-joined')"
    />
    <Fade :show="scene.since('arrows-return')" :delay="350">
      <Filmstrip :done="2" :current="3" :focus="scene.at('overview') ? null : 2">
        <template #cell-2>
          <ArrowPair
            v-bind="arrows"
            :book-length="isOnCircle ? arrows.shuLength : arrows.bookLength"
            :circle="isOnCircle ? arrows.shuLength : 0"
            show-angle
          />
        </template>
      </Filmstrip>
    </Fade>
    <StageNote :show="scene.within('full-vocabulary', 'arrows-return')">{{ scene.since('arrows-return') ? '示意' : '機率為示意' }}</StageNote>
    <StageNote side="left" :show="!scene.since('arrows-return')">seed 42</StageNote>
  </SceneStage>
</template>
