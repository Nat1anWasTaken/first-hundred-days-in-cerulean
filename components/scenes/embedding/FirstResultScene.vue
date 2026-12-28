<script setup lang="ts">
import type { FirstResultPoint } from '../shared/FirstResultChart.vue'
import type { Source } from '../shared/PromptPair.vue'
import { useScene } from '../../../composables/useScene'
import { FLORES_LABEL } from '../../../data/geometry'
import { FOUR_LANGUAGES, LOCKED_SHARE } from '../../../data/languages'
import { ENGLISH_WORDS } from '../../../data/prompts'
import { CHART } from '../../charts/layout'
import LanguageBand from '../../geometry/LanguageBand.vue'
import FirstResultChart from '../shared/FirstResultChart.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import PromptPair from '../shared/PromptPair.vue'
import TrainedModels from './TrainedModels.vue'

/** First result of the large models: the multilingual model, then only its embedding with a new Transformer */
const STEPS = [
  'trained-models', // prelude: last picture of TrainedModelsScene
  'multilingual-model',
  'multilingual-unrelated',
  'multilingual-correct',
  'keep-embedding',
  'new-transformer',
  'frozen-unrelated',
  'frozen-correct',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const points = scene.keyframes<FirstResultPoint[]>({
  'trained-models': [],
  'multilingual-unrelated': ['multilingual-unrelated'],
  'multilingual-correct': ['multilingual-unrelated', 'multilingual-correct'],
  'frozen-unrelated': ['multilingual-unrelated', 'multilingual-correct', 'frozen-unrelated'],
  'frozen-correct': ['multilingual-unrelated', 'multilingual-correct', 'frozen-unrelated', 'frozen-correct'],
})
/** The source sentence that belongs to the newest number */
const source = scene.keyframes<Source>({
  'trained-models': 'unrelated',
  'multilingual-correct': 'correct',
  'new-transformer': 'unrelated',
  'frozen-correct': 'correct',
})

/** Training data of the new Transformer, in its still empty chart row */
const TRAINING = { x: CHART.x + 40, y: CHART.y + CHART.rowGap, width: 240, height: 24 }
/** Interrupts the grid of the chart, so that the drawing does not read as data */
const CLEARED = { x: CHART.x - 2, y: TRAINING.y - 34, width: CHART.width + 4, height: 68 }
</script>

<template>
  <SceneStage>
    <Fade :show="scene.since('multilingual-model')" :delay="300">
      <FirstResultChart
        :points="points"
        :show-frozen="scene.since('keep-embedding')"
        :frozen-embedding-only="!scene.since('new-transformer')"
      />
    </Fade>
    <Fade :show="scene.at('new-transformer')">
      <rect v-bind="CLEARED" fill="white" />
      <g :transform="`translate(${TRAINING.x} ${TRAINING.y})`">
        <path d="M-8 0H-34m8 -6l-8 6l8 6" fill="none" stroke="var(--google-gray)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <LanguageBand :y="-TRAINING.height / 2" :width="TRAINING.width" :height="TRAINING.height" :languages="FOUR_LANGUAGES" :locked-share="LOCKED_SHARE" />
        <text class="t-label muted" :x="TRAINING.width + 16" dominant-baseline="central">訓練時遮掉未見 token</text>
      </g>
    </Fade>
    <TrainedModels :show="scene.at('trained-models')" />
    <StageNote :show="scene.at('trained-models')" />
    <StageNote side="left" :show="scene.since('multilingual-model')">{{ FLORES_LABEL }}</StageNote>
    <template #html>
      <PromptPair
        layout="line"
        :show="scene.since('multilingual-model')"
        :source="source"
        :cursor="ENGLISH_WORDS.length"
      />
    </template>
  </SceneStage>
</template>
