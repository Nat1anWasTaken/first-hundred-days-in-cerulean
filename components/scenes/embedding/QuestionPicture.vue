<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { FIGURE, ROW, rowCenter } from '../../geometry/modelFigure'
import { createRandom } from '../../geometry/random'
import Fade from '../../stage/Fade.vue'
import StageNote from '../../stage/StageNote.vue'
import ResearchQuestion from '../shared/ResearchQuestion.vue'

/**
 * Title, question, and below it 「書」 and book with two nearby points. The words
 * stand where the model figure will put its input and its output.
 */
const props = defineProps<{
  text: boolean
  /** Title and question at the top, making room for the points */
  raised: boolean
  points: boolean
}>()

const TITLE_Y = { alone: 196, abovePoints: 82 }
const QUESTION_Y = { alone: 272, abovePoints: 142 }

const y = useTween(() => props.raised
  ? [TITLE_Y.abovePoints, QUESTION_Y.abovePoints]
  : [TITLE_Y.alone, QUESTION_Y.alone], { duration: DURATION.base })

const words = {
  shu: { x: FIGURE.inputX, y: rowCenter(ROW.shu), point: { x: 474, y: 372 } },
  book: { x: FIGURE.scoreLabelX, y: rowCenter(ROW.book), point: { x: 512, y: 398 } },
}

/** Other tokens of the embedding: only there so that "near" has a meaning */
const OTHERS = 26
const KEEP_CLEAR = 64
const area = { x: 330, y: 268, width: 320, height: 224 }
const random = createRandom(5)
const others = Array.from({ length: OTHERS }, () => ({
  x: area.x + random.next() * area.width,
  y: area.y + random.next() * area.height,
})).filter(p => Math.hypot(p.x - 493, p.y - 385) > KEEP_CLEAR)
</script>

<template>
  <g>
    <Fade :show="text" :delay="350">
      <text class="t-title middle" x="490" :y="y[0]">Seen Through Geometry</text>
      <ResearchQuestion :y="y[1]" />
    </Fade>

    <Fade :show="points" :delay="500">
      <circle v-for="(p, i) in others" :key="i" :cx="p.x" :cy="p.y" r="5" fill="var(--stage-line)" />
      <path
        :d="`M${words.shu.x + 16} ${words.shu.y}L${words.shu.point.x - 14} ${words.shu.point.y}`"
        stroke="var(--lang-zh)" stroke-width="2" stroke-linecap="round"
      />
      <path
        :d="`M${words.book.x - 14} ${words.book.y}L${words.book.point.x + 14} ${words.book.point.y}`"
        stroke="var(--lang-en)" stroke-width="2" stroke-linecap="round"
      />
      <circle :cx="words.shu.point.x" :cy="words.shu.point.y" r="8" fill="var(--lang-zh)" />
      <circle :cx="words.book.point.x" :cy="words.book.point.y" r="8" fill="var(--lang-en)" />
      <text class="word" :x="words.book.x" :y="words.book.y" dominant-baseline="central">book</text>
      <text class="word end" :x="words.shu.x" :y="words.shu.y" dominant-baseline="central">書</text>
    </Fade>
    <StageNote :show="points" />
  </g>
</template>

<style scoped>
.word {
  font-size: 44px;
  font-weight: 500;
}
</style>
