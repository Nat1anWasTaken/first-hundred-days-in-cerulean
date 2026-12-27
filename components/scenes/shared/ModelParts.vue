<script setup lang="ts">
import type { LanguageId } from '../../../data/languages'
import type { PartsLayout } from './englishLayout'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { TRAINING } from '../../../data/experiments'
import EmbeddingTable from '../../geometry/EmbeddingTable.vue'
import LanguageBand from '../../geometry/LanguageBand.vue'
import ModelFigure from '../../geometry/ModelFigure.vue'
import PinMark from '../../geometry/PinMark.vue'
import Fade from '../../stage/Fade.vue'

/**
 * Embedding, Transformer and training data of one model as separate pieces that
 * can be rearranged. With `asSign` they arrive on a ModelGlyph and vanish
 * there; the scene shows the sign itself.
 */
const props = withDefaults(defineProps<{
  layout: PartsLayout
  languages: LanguageId[]
  asSign?: boolean
  showTransformer?: boolean
  showBand?: boolean
  /** Milliseconds before the band appears */
  bandDelay?: number
  showAmount?: boolean
  /** Has the Transformer been trained yet? */
  trained?: boolean
  pinned?: boolean
  /** Coarser 8 × 8 table, as in the filmstrip picture */
  squareTable?: boolean
  bandSide?: 'above' | 'below'
  tableColor?: string
  tableSeed?: number
}>(), {
  showTransformer: true,
  showBand: true,
  showAmount: true,
  trained: true,
  pinned: true,
  bandSide: 'above',
  tableColor: 'var(--lang-zh)',
  tableSeed: 11,
})

/** Same pace as ModelFigure */
const MOVE = { duration: DURATION.move }

const table = useTween(() => ({ ...props.layout.table }), MOVE)
const band = useTween(() => ({ ...props.layout.band }), MOVE)
const tableBox = computed(() => ({ x: table.value.x, y: table.value.y, width: table.value.width, height: table.value.height }))

/** 1 = arrived on the sign; the parts vanish over the last bit of the way */
const arrival = useTween(() => props.asSign ? 1 : 0, MOVE)
const opacity = computed(() => Math.min((1 - arrival.value) / 0.04, 1))

const amount = computed(() => props.bandSide === 'above'
  ? { x: band.value.x + band.value.width + 14, y: band.value.y + band.value.height / 2 }
  : { x: band.value.x + band.value.width / 2, y: band.value.y + band.value.height + 20 })
</script>

<template>
  <g :opacity="opacity">
    <Fade :show="showTransformer">
      <!-- Its own band is replaced by the one below, which can change size -->
      <ModelFigure
        v-bind="layout.transformer"
        :show-table="false"
        :show-band="showBand && !asSign && bandSide === 'above'"
        :trained-on="trained ? languages : []"
      />
    </Fade>
    <Fade :show="showBand" :delay="bandDelay">
      <LanguageBand v-bind="band" :languages="languages" />
      <Fade :show="showAmount && !asSign" :duration="250">
        <text class="t-label muted" :class="{ middle: bandSide === 'below' }" v-bind="amount" dominant-baseline="central">{{ TRAINING.amount }}</text>
      </Fade>
    </Fade>
    <g>
      <EmbeddingTable v-bind="tableBox" :color="tableColor" :seed="tableSeed" />
      <Fade :show="squareTable">
        <EmbeddingTable v-bind="tableBox" :rows="8" :columns="8" :color="tableColor" :seed="tableSeed" />
      </Fade>
      <Fade :show="pinned">
        <PinMark :x="table.x" :y="table.y" :size="table.pin" />
      </Fade>
    </g>
  </g>
</template>
