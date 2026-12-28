<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import type { LanguageId } from '../../../data/languages'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import Filmstrip from '../../geometry/Filmstrip.vue'
import { FIGURE } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import { STAGE } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import ResearchQuestion from '../shared/ResearchQuestion.vue'
import { zoomIntoTransform } from '../shared/zoomInto'
import ZoomFromTimeline from '../shared/ZoomFromTimeline.vue'
import AlignedVectors from './AlignedVectors.vue'
import { REFERENCE_MODEL } from './layout'
import ReferenceModel from './ReferenceModel.vue'
import SeptemberFigure from './SeptemberFigure.vue'
import WritePath from './WritePath.vue'

/**
 * Out of the time line into the figure from September; reading and predicting use
 * one table; a look inside that table; the question and the map of its four parts;
 * then only the table is kept.
 */
const STEPS = [
  'timeline', // prelude: last picture of RecapScene
  'september-figure',
  'read',
  'predict',
  'vectors', // inside the embedding: words of both languages as points
  'near-pair', // 「書」 next to book
  'both-read', // back out: in a normal multilingual model both parts have read Chinese
  'question',
  'map', // four parts to come, all still empty
  'original', // into the first part: the multilingual model and its training data
  'keep-table', // the model leaves for the corner, its table stays, locked
  'new-transformer', // randomly initialised
  'train',
  'read-chinese',
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const languages = scene.keyframes<LanguageId[]>({
  'timeline': MODELS.multilingual.languages,
  'train': FOUR_LANGUAGES,
})

const arrival = scene.tween({ 'timeline': 0, 'september-figure': 1 }, { duration: 1700 })

// — Camera: into the embedding table, which has the proportions of the stage
const TABLE_SCALE = FIGURE.table.width / STAGE.width
const tableOrigin = {
  x: FIGURE.table.x,
  y: FIGURE.table.y + (FIGURE.table.height - STAGE.height * TABLE_SCALE) / 2,
}
const inside = scene.tween({ 'timeline': 0, 'vectors': 1, 'both-read': 0 }, { duration: DURATION.slow })
const ramp = (from: number, to: number) => Math.min(Math.max((inside.value - from) / (to - from), 0), 1)
const figureOpacity = computed(() => 1 - ramp(0.45, 0.9))
const vectorsOpacity = computed(() => ramp(0.45, 0.9))

/** The September figure collapses, then the model figure takes its place */
const collapse = scene.beats('read', [850])

/** The new Transformer is only marked as trained after its data has arrived */
const trainingBeats = scene.beats('train', [1100])
const isTrained = () => !scene.since('new-transformer') || trainingBeats.value > 0 && scene.since('train')

/**
 * A copy of the original model leaves for the corner. Its table and Transformer
 * travel separately, each to its half of the sign, and turn into it on arrival.
 */
const LANDING = 750
const departure = scene.beats('keep-table', [LANDING])
const isDeparting = () => scene.at('keep-table') && departure.value < 1
const isLanding = () => scene.at('keep-table') && departure.value === 1
</script>

<template>
  <SceneStage>
    <ZoomFromTimeline :progress="arrival">
      <g class="camera" :transform="zoomIntoTransform(tableOrigin, TABLE_SCALE, inside)">
        <SeptemberFigure :show="!scene.since('read') || scene.at('read') && collapse < 1" :collapsed="scene.since('read')" />

        <g :opacity="figureOpacity">
          <!-- At 'original' it waits below the copy in the first cell of the map -->
          <Fade
            :show="scene.since('read') && !scene.at('question', 'map')"
            :delay="scene.at('read') ? 700 : scene.at('original') ? DURATION.slow : 300"
            :duration="scene.at('map') ? 0 : undefined"
          >
            <ModelFigure
              :shu="scene.within('read', 'near-pair') || scene.since('read-chinese')"
              :book="scene.within('vectors', 'near-pair')"
              :show-input="scene.within('read', 'predict') || scene.since('read-chinese')"
              :show-output="scene.at('predict')"
              :show-scores="scene.at('predict')"
              :show-transformer="!scene.at('keep-table')"
              :trained-on="isTrained() ? languages : []"
              :table-trained-on="scene.since('both-read') ? MODELS.multilingual.languages : []"
              :band-to-table="!scene.since('keep-table')"
              :pinned="scene.since('keep-table')"
              :show-band="scene.within('both-read', 'original') || scene.since('train')"
              :band-languages="languages"
              :band-amount="scene.since('train') ? TRAINING.amount : undefined"
            >
              <WritePath :show="scene.at('predict')" />
            </ModelFigure>
          </Fade>
        </g>

        <g v-if="inside > 0" :opacity="vectorsOpacity" :transform="`translate(${tableOrigin.x} ${tableOrigin.y}) scale(${TABLE_SCALE})`">
          <AlignedVectors :focus-book="scene.since('near-pair')" />
        </g>
      </g>
    </ZoomFromTimeline>
    <StageNote :show="scene.within('vectors', 'near-pair')" />

    <Fade :show="scene.at('question')" :delay="350">
      <ResearchQuestion />
    </Fade>

    <!-- Leaves at once: by then the same figure stands below it -->
    <Fade :show="scene.within('map', 'original')" :delay="scene.at('map') ? 350 : 0" :duration="scene.since('keep-table') ? 0 : undefined">
      <Filmstrip :done="0" :focus="scene.at('map') ? null : 1" heading="Seen Through Geometry">
        <template #cell-1>
          <Fade :show="scene.since('original')">
            <ModelFigure
              :trained-on="MODELS.multilingual.languages"
              :table-trained-on="MODELS.multilingual.languages"
              band-to-table
              :band-languages="MODELS.multilingual.languages"
              show-band
            />
          </Fade>
        </template>
      </Filmstrip>
    </Fade>

    <g :style="{ opacity: isDeparting() ? 1 : 0, transition: isLanding() ? 'opacity var(--motion-fade) ease' : 'none' }">
      <ModelFigure
        v-bind="scene.since('keep-table') ? REFERENCE_MODEL.shrunkTable : {}"
        :table-trained-on="MODELS.multilingual.languages"
        :show-transformer="false"
      />
      <ModelFigure
        v-bind="scene.since('keep-table') ? REFERENCE_MODEL.shrunkTransformer : {}"
        :trained-on="MODELS.multilingual.languages"
        :band-languages="MODELS.multilingual.languages"
        :show-band="!scene.since('keep-table')"
        :show-table="false"
      />
    </g>
    <ReferenceModel :show="scene.since('keep-table')" :delay="LANDING" />
  </SceneStage>
</template>

<style scoped>
/* Otherwise the browser lays out every text again for each frame of the zoom */
.camera {
  text-rendering: geometricPrecision;
}
</style>
