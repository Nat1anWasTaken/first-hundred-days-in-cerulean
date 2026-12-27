<script setup lang="ts">
import type { ModelId } from '../../../data/models'
import type { Arrangement } from './PairingPictures.vue'
import type { RainScore, RainView } from './RainScores.vue'
import type { TranslationScore } from './TranslationScores.vue'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { FLORES_LABEL } from '../../../data/geometry'
import Filmstrip from '../../geometry/Filmstrip.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import RainSentence from '../shared/RainSentence.vue'
import { PAIR_ROWS } from './layout'
import MeanOfTraining from './MeanOfTraining.vue'
import PairingPictures from './PairingPictures.vue'
import RainScores from './RainScores.vue'
import TranslationPrompt from './TranslationPrompt.vue'
import TranslationScores from './TranslationScores.vue'
import VectorNeighbours from './VectorNeighbours.vue'

/** Same vectors, different pairing: Mean, then Shuffle, first on 「雨」, then on the English translation */
const STEPS = [
  'second-shu', // prelude: last picture of RandomVectorsScene
  // Two models, Mean
  'two-models',
  'mean-vectors',
  'mean-scores',
  // One model, Shuffle
  'one-model',
  'other-batch',
  'copy-original',
  'swap-labels',
  'shuffle-score',
  // English translation after Chinese
  'english-task',
  'zh-original-unrelated',
  'zh-original-correct',
  'zh-shuffle-unrelated',
  'zh-shuffle-correct',
  'zh-mean',
  // English translation after Fake-French
  'french-task',
  'fr-original-unrelated',
  'fr-original-correct',
  'fr-shuffle',
  // Back to 「書、雨、書」
  'shuffled-pairing',
  'original-neighbours',
  'shuffled-neighbours',
  'pairing-only',
  'overview', // postlude: PairingFilmstripScene, where stepping back starts from
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

// Picking 「雨」

const view = scene.keyframes<RainView>({
  'second-shu': 'random-only',
  'two-models': 'two-models',
  'one-model': 'one-model',
})
const models = scene.keyframes<ModelId[]>({
  'second-shu': ['random'],
  'two-models': ['frozen', 'random'],
  'one-model': ['frozen'],
  'shuffled-pairing': [],
})
/** The two rows travel first; sentence, header and scale appear once the way is free */
const rowsArrived = scene.beats('two-models', [600])
const isPickingRain = computed(() => scene.within('two-models', 'shuffle-score') && rowsArrived.value > 0)
const rainScores = scene.keyframes<RainScore[]>({
  'second-shu': ['random'],
  'two-models': ['frozen', 'random'],
  'mean-scores': ['frozen', 'random', 'frozen-mean', 'random-mean'],
  'one-model': ['frozen', 'frozen-mean'],
  'shuffle-score': ['frozen', 'frozen-mean', 'frozen-shuffle'],
  'english-task': [],
})

// Diagrams next to the rows

const arrangement = scene.keyframes<Arrangement>({
  'second-shu': 'random-only',
  'two-models': 'two-models',
  'one-model': 'one-model',
  'shuffled-pairing': 'shuffle-only',
})
/** Training vectors appear, gather into their mean, then the characters point to it */
const meanBeats = scene.beats('mean-vectors', [600, 1100])
const pointsToMean = computed(() => scene.within('mean-vectors', 'mean-scores') && meanBeats.value === 2)

// Predicting the English translation

const isTranslating = computed(() => scene.within('english-task', 'fr-shuffle'))
/** Mean and the last shuffle show both conditions in one step, the correct source second */
const meanPair = scene.beats('zh-mean', [1000])
const frenchPair = scene.beats('fr-shuffle', [1000])

const ZH_BEFORE_MEAN = ['zh-original-unrelated', 'zh-original-correct', 'zh-shuffle-unrelated', 'zh-shuffle-correct'] as const
const FR_BEFORE_SHUFFLE = ['fr-original-unrelated', 'fr-original-correct'] as const
const translationScores = computed<TranslationScore[]>(() => {
  if (!isTranslating.value)
    return []
  if (scene.since('fr-shuffle'))
    return [...FR_BEFORE_SHUFFLE, 'fr-shuffle-unrelated', ...(frenchPair.value ? ['fr-shuffle-correct' as const] : [])]
  if (scene.since('french-task'))
    return FR_BEFORE_SHUFFLE.filter(id => scene.since(id))
  if (scene.since('zh-mean'))
    return [...ZH_BEFORE_MEAN, 'zh-mean-unrelated', ...(meanPair.value ? ['zh-mean-correct' as const] : [])]
  return ZH_BEFORE_MEAN.filter(id => scene.since(id))
})
/** The source sentence belongs to the newest score; before the first one it is the correct sentence */
const source = computed(() => {
  const newest = translationScores.value.at(-1)
  return newest?.endsWith('unrelated') ? 'unrelated' : 'correct'
})
</script>

<template>
  <SceneStage>
    <RainSentence :show="isPickingRain" answer />
    <TranslationPrompt :show="isTranslating" :language="scene.since('french-task') ? 'fake-french' : 'zh'" :source="source" />

    <RainScores :view="view" :models="models" :scores="rainScores" :show-scale="isPickingRain" />
    <TranslationScores :scores="translationScores" :show="isTranslating" />

    <VectorNeighbours :show="scene.within('original-neighbours', 'shuffled-neighbours')" :swapped="scene.since('shuffled-neighbours')" />
    <!-- The camera stays in the cell, where cell and slide coordinates are equal -->
    <Filmstrip :done="1" :current="2" :focus="scene.at('overview') ? null : 1">
      <template #cell-1>
        <PairingPictures
          :arrangement="arrangement"
          :points-to-mean="pointsToMean"
          :other-batch="scene.at('other-batch')"
          :show-mean="scene.within('one-model', 'zh-mean')"
          :show-shuffle="scene.since('copy-original')"
          :swapped="scene.since('swap-labels') && !scene.at('original-neighbours')"
          :fake-french="scene.within('french-task', 'fr-shuffle')"
        />
      </template>
    </Filmstrip>
    <MeanOfTraining
      v-for="y in PAIR_ROWS"
      :key="y"
      :y="y"
      :show="scene.at('mean-vectors')"
      :gathered="meanBeats > 0"
    />

    <StageNote side="left" :show="isTranslating">{{ FLORES_LABEL }}</StageNote>
    <StageNote :show="!scene.at('overview')">{{ scene.within('two-models', 'fr-shuffle') ? '連線為示意' : '示意' }}</StageNote>
  </SceneStage>
</template>
