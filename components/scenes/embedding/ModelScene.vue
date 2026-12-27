<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import type { LanguageId } from '../../../data/languages'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import { REFERENCE_MODEL } from './layout'
import QuestionPicture from './QuestionPicture.vue'
import ReferenceModel from './ReferenceModel.vue'
import SeptemberFigure from './SeptemberFigure.vue'
import WritePath from './WritePath.vue'

/** The figure from September; reading and predicting use one table; then only that table is kept */
const STEPS = [
  'two-points', // prelude: last picture of QuestionScene
  'september-figure',
  'read',
  'predict',
  'original', // the multilingual model and its training data
  'keep-table', // the model leaves for the corner, its table stays, locked
  'new-transformer', // randomly initialised
  'train',
  'read-chinese',
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const languages = scene.keyframes<LanguageId[]>({
  'two-points': MODELS.multilingual.languages,
  'train': FOUR_LANGUAGES,
})

/** The September figure collapses, then the model figure takes its place */
const collapse = scene.beats('read', [850])

/** The new Transformer is only marked as trained after its data has arrived */
const trainingBeats = scene.beats('train', [1100])
const isTrained = () => !scene.since('new-transformer') || trainingBeats.value > 0 && scene.since('train')

/** A copy of the original model that shrinks into the sign in the corner */
const departure = scene.beats('keep-table', [DURATION.move])
const isDeparting = () => scene.at('keep-table') && departure.value < 1
</script>

<template>
  <SceneStage>
    <QuestionPicture
      :text="scene.at('two-points')"
      raised
      :points="scene.at('two-points')"
    />

    <SeptemberFigure :show="scene.at('september-figure') || scene.at('read') && collapse < 1" :collapsed="scene.since('read')" />

    <Fade :show="scene.since('read')" :delay="700">
      <ModelFigure
        :shu="!scene.within('original', 'train')"
        :show-input="scene.within('read', 'predict') || scene.since('read-chinese')"
        :show-output="scene.at('predict')"
        :show-scores="scene.at('predict')"
        :show-transformer="!scene.at('keep-table')"
        :trained-on="isTrained() ? languages : []"
        :pinned="scene.since('keep-table')"
        :show-band="scene.at('original') || scene.since('train')"
        :band-languages="languages"
        :band-amount="scene.since('train') ? TRAINING.amount : undefined"
      >
        <WritePath :show="scene.at('predict')" />
      </ModelFigure>
    </Fade>

    <g :style="{ opacity: isDeparting() ? 1 : 0 }">
      <ModelFigure
        v-bind="scene.since('keep-table') ? REFERENCE_MODEL.shrunkFigure : {}"
        :trained-on="MODELS.multilingual.languages"
        :band-languages="MODELS.multilingual.languages"
        show-band
      />
    </g>
    <ReferenceModel :show="scene.since('keep-table')" :delay="750" />
  </SceneStage>
</template>
