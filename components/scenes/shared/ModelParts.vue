<script setup lang="ts">
import type { LanguageId } from '../../../data/languages'
import type { PartsLayout } from './englishLayout'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { TRAINING } from '../../../data/experiments'
import { LOCKED_SHARE } from '../../../data/languages'
import EmbeddingTable from '../../geometry/EmbeddingTable.vue'
import LanguageBand from '../../geometry/LanguageBand.vue'
import { FIGURE } from '../../geometry/modelFigure'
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
  /** What the table was trained on, as a band below it */
  tableLanguages?: LanguageId[]
  showTableBand?: boolean
  asSign?: boolean
  showTransformer?: boolean
  showBand?: boolean
  /** Show Chinese as locked at the end of the band; never on the sign */
  lockChinese?: boolean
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
  tableLanguages: () => [],
  showTableBand: true,
  showTransformer: true,
  showBand: true,
  lockChinese: true,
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
const lockedShare = useTween(() => props.lockChinese && !props.asSign ? LOCKED_SHARE : 0, MOVE)
const tableBox = computed(() => ({ x: table.value.x, y: table.value.y, width: table.value.width, height: table.value.height }))
/** Shrinks and grows with the table */
const tableBand = computed(() => {
  const { x, y, width, height } = table.value
  const scale = width / FIGURE.table.width
  return { x, width, y: y + height + FIGURE.tableBand.gap * scale, height: FIGURE.tableBand.height * scale }
})

/** 1 = arrived on the sign; the parts vanish over the last bit of the way */
const arrival = useTween(() => props.asSign ? 1 : 0, MOVE)
const opacity = computed(() => Math.min((1 - arrival.value) / 0.04, 1))

/**
 * 1 = the 8 × 8 table covers the fine one, which is then not drawn at all: moving
 * its 128 hidden cells costs frames. Takes longer than the fade that covers it.
 */
const covered = useTween(() => props.squareTable ? 1 : 0, MOVE)

const amount = computed(() => props.bandSide === 'above'
  ? { x: band.value.x + band.value.width + 14, y: band.value.y + band.value.height / 2 }
  : { x: band.value.x + band.value.width / 2, y: band.value.y + band.value.height + 20 })
</script>

<template>
  <!-- geometricPrecision: otherwise every text is laid out again in each frame that scales it -->
  <g :opacity="opacity" text-rendering="geometricPrecision">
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
      <LanguageBand v-bind="band" :languages="languages" :locked-share="lockedShare" />
      <Fade :show="showAmount && !asSign" :duration="250">
        <text class="t-label muted" :class="{ middle: bandSide === 'below' }" v-bind="amount" dominant-baseline="central">{{ TRAINING.amount }}</text>
      </Fade>
    </Fade>
    <g>
      <EmbeddingTable v-if="covered < 1" v-bind="tableBox" :color="tableColor" :seed="tableSeed" />
      <Fade :show="squareTable">
        <EmbeddingTable v-bind="tableBox" :rows="8" :columns="8" :color="tableColor" :seed="tableSeed" />
      </Fade>
      <Fade v-if="tableLanguages.length" :show="showTableBand && !asSign" :duration="250">
        <LanguageBand v-bind="tableBand" :languages="tableLanguages" />
      </Fade>
      <Fade :show="pinned">
        <PinMark :x="table.x" :y="table.y" :size="table.pin" />
      </Fade>
    </g>
  </g>
</template>
