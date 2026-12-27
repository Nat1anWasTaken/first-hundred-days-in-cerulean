<script lang="ts">
export const TOKEN_COUNT_STEPS = [
  'both-ends', // prelude: last picture of PriorWorkScene
  'data', // Chinese is taken out of the training data and leaves a gap
  'count-chinese',
  'french', // the French sentence with its original IDs
  'overlap', // IDs that other languages use, too
  'fake', // same text, new IDs
  'fake-in-table', // the multilingual model has learned them
  'fake-unread', // the retrained Transformer has not
] as const
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useTween } from '../../../composables/useTween'
import { FOUR_LANGUAGES, LANGUAGES, languageSegments } from '../../../data/languages'
import EmbeddingTable from '../../geometry/EmbeddingTable.vue'
import { FRENCH_LAYOUT, FRENCH_ROW } from '../../geometry/frenchTokens'
import FrenchTokens from '../../geometry/FrenchTokens.vue'
import LanguageBand from '../../geometry/LanguageBand.vue'
import { FIGURE } from '../../geometry/modelFigure'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import StageNote from '../../stage/StageNote.vue'
import { FIGURE_ON_RIGHT } from './PriorWorkPicture.vue'

/** Which token IDs occur in the four-language data: Chinese, French, Fake-French */
const props = defineProps<{
  step: typeof TOKEN_COUNT_STEPS[number]
  /** Everything but the band disappears; the band returns to the full model figure */
  leaving?: boolean
}>()

const since = (step: typeof TOKEN_COUNT_STEPS[number]) =>
  TOKEN_COUNT_STEPS.indexOf(props.step) >= TOKEN_COUNT_STEPS.indexOf(step)

const BAND = { width: 560, height: 40 }
const BAND_X = { alone: 108, aboveSentence: MARGIN }
const BAND_Y = { alone: 200, aboveSentence: 72 }
/** Counts to the right of the band */
const COUNT = { x: 656, valueX: 916, firstY: 20, secondY: 54 }
/** The Chinese part at the end of the band, as wide as the Spanish one, and how far it is pulled out */
const CHINESE = { gap: 3, width: 109, drop: 84, angle: 6, opacity: 0.45 }
/** The Chinese count below the part that was taken out */
const COUNT_BELOW = { x: BAND_X.alone + BAND.width + CHINESE.gap, y: BAND_Y.alone + CHINESE.drop + BAND.height + 40, width: 204 }
const SENTENCE_Y = 232
const TABLE = { x: MARGIN, y: 406, width: BAND.width, height: 90, rows: 5, columns: 28 }
const NEW_ROWS = [1, 3]

const bandY = () => since('french') ? BAND_Y.aboveSentence : BAND_Y.alone
const band = useTween(() => {
  const { x, y, scale } = FIGURE_ON_RIGHT
  if (props.leaving)
    return { ...FIGURE.band }
  if (!since('data')) {
    return {
      x: x + FIGURE.band.x * scale,
      y: y + FIGURE.band.y * scale,
      width: FIGURE.band.width * scale,
      height: FIGURE.band.height * scale,
    }
  }
  return { x: since('french') ? BAND_X.aboveSentence : BAND_X.alone, y: bandY(), ...BAND }
}, { duration: 1000 })

const countY = useTween(bandY)
const chineseCount = useTween(() => since('french')
  ? { x: COUNT.x, valueX: COUNT.valueX, y: BAND_Y.aboveSentence + COUNT.firstY }
  : { x: COUNT_BELOW.x, valueX: COUNT_BELOW.x + COUNT_BELOW.width, y: COUNT_BELOW.y })

/** 0: Chinese is still part of the data, 1: taken out. Waits until it has been seen in place. */
const removal = useTween(() => since('data') ? 1 : 0, { duration: 1000, delay: 1900 })
const showsChinese = () => since('data') && !since('french') && !props.leaving

/** From a French token to the language whose text also contains its ID */
const overlaps = computed(() => {
  const segments = languageSegments(FOUR_LANGUAGES, BAND.width)
  const top = BAND_Y.aboveSentence + BAND.height + 6
  return FRENCH_LAYOUT.filter(token => token.alsoIn).map((token) => {
    const segment = segments.find(s => s.id === token.alsoIn)!
    const siblings = FRENCH_LAYOUT.filter(t => t.alsoIn === token.alsoIn)
    const x1 = MARGIN + token.left + token.width / 2
    const x2 = MARGIN + segment.x + segment.width * (siblings.indexOf(token) + 1) / (siblings.length + 1)
    const middle = (top + SENTENCE_Y) / 2
    return { d: `M${x1} ${SENTENCE_Y - 5}C${x1} ${middle} ${x2} ${middle} ${x2} ${top}`, color: segment.color }
  })
})

const rowLabelX = (() => {
  const last = FRENCH_LAYOUT[FRENCH_LAYOUT.length - 1]
  return MARGIN + last.left + last.width + 14
})()
const upperCenter = SENTENCE_Y + FRENCH_ROW.height / 2
const lowerCenter = upperCenter + FRENCH_ROW.lowerY
</script>

<template>
  <g>
    <LanguageBand v-bind="band" :languages="FOUR_LANGUAGES" />

    <Fade :show="showsChinese()" :delay="850">
      <g :transform="`translate(${band.x + band.width + CHINESE.gap} ${band.y})`">
        <rect
          x="1" y="1" :width="CHINESE.width - 2" :height="BAND.height - 2" rx="4"
          fill="none" stroke="var(--lang-zh)" stroke-width="2" stroke-dasharray="6 5"
          :opacity="Math.min(removal * 4, 1)"
        />
        <g
          :transform="`translate(0 ${removal * CHINESE.drop}) rotate(${removal * CHINESE.angle} ${CHINESE.width / 2} ${BAND.height / 2})`"
          :opacity="1 - removal * (1 - CHINESE.opacity)"
        >
          <rect :width="CHINESE.width" :height="BAND.height" rx="4" :fill="LANGUAGES.zh.color" />
          <text
            class="middle on-color" :x="CHINESE.width / 2" :y="BAND.height / 2" dominant-baseline="central"
            :style="{ fontSize: `${BAND.height * 0.62}px`, fontWeight: 600 }"
          >{{ LANGUAGES.zh.short }}</text>
        </g>
      </g>
    </Fade>

    <Fade :show="since('count-chinese') && !leaving" :dy="-20">
      <Fade :dim="since('french')" :dim-to="0.35">
        <text class="t-body" :x="chineseCount.x" :y="chineseCount.y" dominant-baseline="central">指定中文 token</text>
        <text class="t-value end zh" :x="chineseCount.valueX" :y="chineseCount.y" dominant-baseline="central">0 次</text>
      </Fade>
    </Fade>
    <Fade :show="since('fake-unread') && !leaving" :dx="-40">
      <g :transform="`translate(0 ${countY})`" dominant-baseline="central">
        <text class="t-body" :x="COUNT.x" :y="COUNT.secondY">Fake-French 新編號</text>
        <text class="t-value end fake" :x="COUNT.valueX" :y="COUNT.secondY">0 次</text>
      </g>
    </Fade>

    <Fade :show="since('french') && !leaving" :delay="350">
      <Fade :show="since('overlap')" :dim="since('fake')">
        <path v-for="line in overlaps" :key="line.d" :d="line.d" fill="none" :stroke="line.color" stroke-width="2" />
      </Fade>
      <FrenchTokens
        :x="MARGIN"
        :y="SENTENCE_Y"
        :lower="since('fake')"
        :lit="since('overlap')"
        :dim-upper="since('fake')"
        :links="since('fake')"
      />
      <text class="t-label muted" :x="rowLabelX" :y="upperCenter" dominant-baseline="central">法文</text>
      <Fade :show="since('fake')">
        <text class="t-label fake" :x="rowLabelX" :y="lowerCenter" dominant-baseline="central">新編號</text>
      </Fade>
    </Fade>

    <Fade :show="since('fake-in-table') && !leaving">
      <EmbeddingTable
        v-bind="TABLE"
        color="var(--lang-zh)"
        :highlights="NEW_ROWS.map(row => ({ row, color: 'var(--lang-fake-fr)' }))"
      />
      <text class="t-label muted" :x="COUNT.x" :y="TABLE.y + TABLE.height / 2" dominant-baseline="central">多語言模型的 Embedding</text>
    </Fade>
    <StageNote :show="(showsChinese() || since('overlap')) && !leaving" />
  </g>
</template>

<style scoped>
.stage-root svg .zh {
  fill: var(--lang-zh-dark);
}

.stage-root svg .fake {
  fill: var(--lang-fake-fr);
}
</style>
