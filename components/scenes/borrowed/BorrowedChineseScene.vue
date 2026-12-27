<script setup lang="ts">
import type { ComparedModel } from '../shared/EnglishComparison.vue'
import type { Condition } from '../shared/TwoModelChart.vue'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { english } from '../../../data/geometry'
import { BOOK_INDEX } from '../../../data/prompts'
import PairingDiagram from '../../geometry/PairingDiagram.vue'
import PromptExample from '../../geometry/PromptExample.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import RainProbability from '../shared/RainProbability.vue'
import EnglishComparison from '../shared/EnglishComparison.vue'
import { PROMPT, ROW_Y, SIGN_X } from '../shared/englishLayout'
import RainSentence from '../shared/RainSentence.vue'
import TwoModelChart from '../shared/TwoModelChart.vue'
import { COMPARED } from './compared'
import ModelSign from './ModelSign.vue'

/** ④ Both models pick 「雨」; does the gap come from the pairing? */
const STEPS = [
  'english-scores', // prelude: last picture of BorrowedModelsScene
  'rain',
  'candidates',
  'own-score',
  'qwen-score',
  'gap',
  'own-pairing', // the suspicion: our own pairing is what helps
  'pairings',
  'shuffled',
  'remaining-gap',
  'what-stayed', // exactly <RainSentence answer /> and the chart, continued in the next part
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** Below the chart: sign on the left of each column, its pairing next to it */
const COLUMN_X = [SIGN_X, 486]
const COLUMN_Y = 464
const PAIRING = { dx: 270, scale: 0.72 }

const ENGLISH: ComparedModel[] = [
  { id: 'own', scores: english.frozen, reveal: 'correct' },
  { id: 'qwen', scores: english.qwen, reveal: 'correct' },
]

const isEnglish = computed(() => scene.at('english-scores'))
const showsPairings = computed(() => scene.since('pairings'))
const columns = computed(() => COMPARED.map((model, i) => ({
  ...model,
  sign: isEnglish.value ? { x: SIGN_X, y: ROW_Y[i] } : { x: COLUMN_X[i], y: COLUMN_Y },
  pairingX: COLUMN_X[i] + PAIRING.dx,
  dim: model.id === 'qwen' && scene.at('own-pairing'),
})))

const noteText = scene.keyframes({ 'english-scores': '例句為示意', 'rain': '示意', 'pairings': '連線為示意' })

/** Labels are exchanged first, then the new scores leave the old ones */
const newScores = scene.beats('shuffled', [900])
const conditions = computed<Condition[]>(() => newScores.value ? ['original', 'shuffle'] : ['original'])
const gap = scene.keyframes<Condition | null>({ 'english-scores': null, 'gap': 'original', 'remaining-gap': 'shuffle' })
</script>

<template>
  <SceneStage>
    <EnglishComparison :models="ENGLISH" :show="isEnglish" />
    <RainSentence :show="!isEnglish" :answer="scene.since('candidates')" />
    <RainProbability :show="scene.at('candidates')" within-chinese />
    <TwoModelChart :show="scene.since('own-score')" :show-qwen="scene.since('qwen-score')" :conditions="conditions" :gap="gap" />

    <Fade v-for="column in columns" :key="column.id" :show="!scene.at('what-stayed')" :dim="column.dim">
      <ModelSign v-bind="column.sign" :name="column.name" :embedding="column.embedding" :embedding-only="showsPairings" />
      <Fade :show="showsPairings" :delay="300">
        <PairingDiagram
          :x="column.pairingX"
          :y="COLUMN_Y"
          :scale="PAIRING.scale"
          v-bind="column.points"
          :pairing="scene.since('shuffled') ? 'shuffle' : 'original'"
        />
      </Fade>
    </Fade>

    <StageNote :show="scene.at('english-scores', 'candidates') || scene.within('pairings', 'remaining-gap')">{{ noteText }}</StageNote>
    <template #html>
      <PromptExample v-bind="PROMPT.top" :show="isEnglish" :show-demonstrations="false" :cursor="BOOK_INDEX" />
    </template>
  </SceneStage>
</template>
