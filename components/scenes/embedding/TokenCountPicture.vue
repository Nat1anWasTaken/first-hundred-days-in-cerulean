<script lang="ts">
export const TOKEN_COUNT_STEPS = [
  'both-ends', // prelude: last picture of PriorWorkScene
  'data', // the band from the model figure up close, Chinese still locked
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
import { FOUR_LANGUAGES, languageSegments, LOCKED_SHARE } from '../../../data/languages'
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

const BAND = {
  alone: { x: 108, y: 200, width: 764, height: 52 },
  aboveSentence: { x: MARGIN, y: 72, width: 560, height: 40 },
}
/** Counts to the right of the band */
const COUNT = { x: 656, valueX: 916, firstY: 20, secondY: 54 }
/** The Chinese count below the locked part, flush with the end of the band */
const COUNT_BELOW = { x: BAND.alone.x + BAND.alone.width - 204, valueX: BAND.alone.x + BAND.alone.width, y: BAND.alone.y + BAND.alone.height + 40 }
const SENTENCE_Y = 232
const TABLE = { x: MARGIN, y: 406, width: BAND.aboveSentence.width, height: 90, rows: 5, columns: 28 }
const NEW_ROWS = [1, 3]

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
  return { ...(since('french') ? BAND.aboveSentence : BAND.alone) }
}, { duration: 1000 })

const chineseCount = useTween(() => since('french')
  ? { x: COUNT.x, valueX: COUNT.valueX, y: BAND.aboveSentence.y + COUNT.firstY }
  : { ...COUNT_BELOW })

/** From a French token to the language whose text also contains its ID */
const overlaps = computed(() => {
  const segments = languageSegments(FOUR_LANGUAGES, BAND.aboveSentence.width * (1 - LOCKED_SHARE))
  const top = BAND.aboveSentence.y + BAND.aboveSentence.height + 6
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
    <LanguageBand v-bind="band" :languages="FOUR_LANGUAGES" :locked-share="LOCKED_SHARE" />

    <Fade :show="since('count-chinese') && !leaving" :dy="-20">
      <Fade :dim="since('french')" :dim-to="0.35">
        <text class="t-body" :x="chineseCount.x" :y="chineseCount.y" dominant-baseline="central">指定中文 token</text>
        <text class="t-value end zh" :x="chineseCount.valueX" :y="chineseCount.y" dominant-baseline="central">0 次</text>
      </Fade>
    </Fade>
    <Fade :show="since('fake-unread') && !leaving" :dx="-40">
      <g :transform="`translate(0 ${BAND.aboveSentence.y})`" dominant-baseline="central">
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
    <StageNote :show="since('data') && step !== 'french' && !leaving" />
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
