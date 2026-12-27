<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { LAB_4, LAB_4_LIMIT, LAB_5, LAB_5_LIMIT, LLAMA_TOKENS } from '../../../data/labs'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import { COLUMN_X, HEADER_Y, SCORES, secondScoreY } from '../shared/octoberLayout'
import PerplexityTable from '../shared/PerplexityTable.vue'
import TechniqueGrid from './TechniqueGrid.vue'

/** The two October labs: what was limited, what was tried, how it scored */
const props = defineProps<SceneRange>()

const scene = useScene([
  'blank', // prelude
  'two-labs',
  'focus-gpt2',
  'gpt2-techniques',
  'gpt2-highlights',
  'gpt2-result',
  'llama-techniques',
  'llama-highlights',
  'llama-result',
], props)

/** Lab number, model and limit while both labs stand side by side */
const OVERVIEW = { leftX: 64, rightX: 520, labelY: 226, modelY: 270, limitY: 310 }
const HEADER = { x: 64, y: HEADER_Y }
const HEADER_LIMIT = { x: COLUMN_X[2], y: HEADER_Y }
/** Training tokens beside the model names, one above the other */
const ROW_LIMIT = { x: 290, y: secondScoreY }

/** 「上限 6B tokens」 lights up alone before the Llama lists open */
const LLAMA_DELAY = { header: 200, limit: 600, lists: 1500 }

const isOverview = computed(() => scene.within('two-labs', 'focus-gpt2'))
const isGpt2 = computed(() => scene.within('two-labs', 'gpt2-result'))
const isLlama = computed(() => scene.since('llama-techniques'))

const gpt2Model = scene.tween({
  'blank': { x: OVERVIEW.leftX, y: OVERVIEW.modelY },
  'gpt2-techniques': HEADER,
})
const gpt2Limit = scene.tween({
  'blank': { x: OVERVIEW.leftX, y: OVERVIEW.limitY, eachSize: 19 },
  'gpt2-techniques': { ...HEADER_LIMIT, eachSize: 0 },
})

// Llama changes place while it is hidden, one step before it returns as the header
const llamaModel = scene.keyframes({
  'blank': { x: OVERVIEW.rightX, y: OVERVIEW.modelY },
  'gpt2-result': HEADER,
})
const llamaLimit = scene.tween({
  'blank': { x: OVERVIEW.rightX, y: OVERVIEW.limitY },
  'gpt2-result': HEADER_LIMIT,
  'llama-result': ROW_LIMIT,
})
const llamaDelay = computed(() => scene.at('llama-techniques') ? LLAMA_DELAY : { header: 200, limit: 200, lists: 0 })
</script>

<template>
  <SceneStage>
    <!-- Lab 4 · GPT-2 -->
    <Fade :show="isOverview">
      <text class="t-label muted" :x="OVERVIEW.leftX" :y="OVERVIEW.labelY">{{ LAB_4.label }}</text>
    </Fade>
    <Fade :show="isGpt2">
      <text class="t-title" :x="gpt2Model.x" :y="gpt2Model.y">{{ LAB_4.model }}</text>
      <text class="t-body" :x="gpt2Limit.x" :y="gpt2Limit.y" xml:space="preserve">{{ LAB_4_LIMIT.hardware }}<tspan :style="{ fontSize: `${gpt2Limit.eachSize}px` }">{{ LAB_4_LIMIT.each }}</tspan>{{ LAB_4_LIMIT.time }}</text>
    </Fade>
    <TechniqueGrid
      :columns="LAB_4.columns"
      :highlights="LAB_4.highlights"
      :show="scene.within('gpt2-techniques', 'gpt2-highlights')"
      :focus="scene.since('gpt2-highlights')"
      :delay="500"
    />
    <PerplexityTable
      :caption="LAB_4.benchmark"
      :scores="LAB_4.scores"
      :footnote="LAB_4.footnote"
      :show="scene.at('gpt2-result')"
      :delay="400"
    />

    <!-- Lab 5 · Llama -->
    <Fade :show="isOverview" :dim="scene.at('focus-gpt2')" :delay="scene.at('two-labs') ? 200 : 0">
      <text class="t-label muted" :x="OVERVIEW.rightX" :y="OVERVIEW.labelY">{{ LAB_5.label }}</text>
    </Fade>
    <Fade :show="isOverview || isLlama" :dim="scene.at('focus-gpt2')" :delay="llamaDelay.header">
      <text class="t-title" :x="llamaModel.x" :y="llamaModel.y">{{ LAB_5.model }}</text>
    </Fade>
    <Fade :show="isOverview || isLlama" :dim="scene.at('focus-gpt2')" :delay="llamaDelay.limit">
      <text class="t-body limit" :class="{ accent: scene.at('llama-techniques'), muted: scene.at('llama-result') }" :x="llamaLimit.x" :y="llamaLimit.y">{{ LAB_5_LIMIT }}</text>
    </Fade>
    <TechniqueGrid
      :columns="LAB_5.columns"
      :highlights="LAB_5.highlights"
      :show="scene.within('llama-techniques', 'llama-highlights')"
      :focus="scene.since('llama-highlights')"
      :delay="LLAMA_DELAY.lists"
    />
    <PerplexityTable
      :caption="LAB_5.benchmark"
      :scores="LAB_5.scores"
      :show="scene.at('llama-result')"
      :delay="400"
    />
    <Fade :show="scene.at('llama-result')" :delay="400">
      <text class="t-body muted" :x="ROW_LIMIT.x" :y="SCORES.firstRowY">{{ LLAMA_TOKENS }}</text>
    </Fade>
  </SceneStage>
</template>

<style scoped>
.limit {
  transition: fill 300ms ease;
}

.stage-root svg .accent {
  fill: var(--google-blue-dark);
}
</style>
