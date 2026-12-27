<script setup lang="ts">
import type { PairingModel } from '../shared/PairingChart.vue'
import type { Visibility } from './MeanShuffleScores.vue'
import { useScene } from '../../../composables/useScene'
import { english } from '../../../data/geometry'
import { ENGLISH_WORDS } from '../../../data/prompts'
import PromptPair from '../shared/PromptPair.vue'
import RainSentence from '../shared/RainSentence.vue'
import TranslationChart from '../../charts/TranslationChart.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import HitRateColumn from './HitRateColumn.vue'
import LookupRates from './LookupRates.vue'
import MeanShuffleScores from './MeanShuffleScores.vue'
import ModelRows from './ModelRows.vue'
import PairingTrio from './PairingTrio.vue'

/** The fixed and the trainable model side by side: English, then Chinese, Mean, Shuffle */
const STEPS = [
  'lookup-rates', // prelude: last picture of LookupScene
  'two-hit-rates',
  'prompt',
  'swap-source',
  'frozen-unrelated',
  'frozen-correct',
  'unmasked-unrelated',
  'unmasked-correct',
  'rain-sentence',
  'rain-answer',
  'chinese-originals',
  'three-characters',
  'mean-vector',
  'mean-scores',
  'mean-dims',
  'original-vectors-back',
  'swap-labels',
  'unmasked-shuffle',
  'frozen-shuffle',
  'nearly-equal',
  'look-at-mean',
  'look-at-shuffle',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const TWO_MODELS: ('frozen' | 'unmasked')[] = ['frozen', 'unmasked']

/** The Chinese line follows the point that is being shown */
const source = scene.keyframes<'correct' | 'unrelated'>({
  'lookup-rates': 'unrelated',
  'swap-source': 'correct',
  'frozen-unrelated': 'unrelated',
  'frozen-correct': 'correct',
  'unmasked-unrelated': 'unrelated',
  'unmasked-correct': 'correct',
})
const ENGLISH = TWO_MODELS.map(id => ({ id, scores: english[id] }))
const englishPoints = scene.keyframes<string[]>({
  'lookup-rates': [],
  'frozen-unrelated': ['frozen-unrelated'],
  'frozen-correct': ['frozen-unrelated', 'frozen-correct'],
  'unmasked-unrelated': ['frozen-unrelated', 'frozen-correct', 'unmasked-unrelated'],
  'unmasked-correct': ['frozen-unrelated', 'frozen-correct', 'unmasked-unrelated', 'unmasked-correct'],
})

const meanPicture = scene.keyframes<Visibility>({
  'lookup-rates': 'hidden',
  'mean-vector': 'shown',
  'mean-dims': 'dimmed',
  'look-at-mean': 'shown',
  'look-at-shuffle': 'dimmed',
})
const meanScores = scene.keyframes<Visibility>({
  'lookup-rates': 'hidden',
  'mean-scores': 'shown',
  'mean-dims': 'dimmed',
  'look-at-mean': 'shown',
  'look-at-shuffle': 'dimmed',
})
const shufflePicture = scene.keyframes<Visibility>({
  'lookup-rates': 'hidden',
  'original-vectors-back': 'shown',
  'look-at-mean': 'dimmed',
  'look-at-shuffle': 'shown',
})
const shuffled = scene.keyframes<PairingModel[]>({
  'lookup-rates': [],
  'unmasked-shuffle': ['unmasked'],
  'frozen-shuffle': TWO_MODELS,
})
</script>

<template>
  <SceneStage>
    <LookupRates :show="scene.at('lookup-rates')" trained emphasize-french french-lost />
    <ModelRows :models="TWO_MODELS" :show="scene.since('two-hit-rates')" />
    <HitRateColumn :show="scene.at('two-hit-rates')" :models="TWO_MODELS" :revealed="TWO_MODELS" />

    <!-- Its row names are the ModelRows above -->
    <Fade :show="scene.within('frozen-unrelated', 'unmasked-correct')">
      <TranslationChart :series="ENGLISH" :shown="englishPoints" />
    </Fade>

    <RainSentence :show="scene.since('rain-sentence')" :answer="scene.since('rain-answer')" />
    <MeanShuffleScores
      :show="scene.since('rain-answer')"
      :show-originals="scene.since('chinese-originals')"
      :mean="meanScores"
      :shuffled="shuffled"
      :dim-shuffle="scene.at('look-at-mean')"
      :show-difference="scene.at('nearly-equal')"
    />
    <PairingTrio
      :original="scene.since('three-characters') ? 'shown' : 'hidden'"
      :mean="meanPicture"
      :shuffle="shufflePicture"
      :swapped="scene.since('swap-labels')"
    />
    <StageNote :show="scene.since('three-characters')">連線為示意</StageNote>
    <template #html>
      <PromptPair layout="line" :show="scene.within('prompt', 'unmasked-correct')" :source="source" :cursor="scene.since('frozen-unrelated') ? ENGLISH_WORDS.length : -1" />
    </template>
  </SceneStage>
</template>
