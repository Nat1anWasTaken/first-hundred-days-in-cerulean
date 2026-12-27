<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { RAIN_CONTEXT } from '../../../data/prompts'
import Fade from '../../stage/Fade.vue'
import { CENTER } from '../../stage/layout'
import RainSentence from '../shared/RainSentence.vue'

/** The sentence about the rain in the middle of the slide, and what each half asks of the model */
const props = withDefaults(defineProps<{
  show?: boolean
  answer?: boolean
  /** Smaller and higher, to make room below */
  raised?: boolean
  /** Name the left half: reading Chinese */
  reads?: boolean
  /** Name the right half: predicting Chinese */
  predicts?: boolean
  /** The blank asks for English instead */
  english?: boolean
}>(), { show: true, answer: false, raised: false, reads: false, predicts: false, english: false })

const LARGE = { size: 56, y: 280 }
const RAISED = { size: 36, y: 186 }
/** Everything below hangs on the large sentence */
const LABEL_Y = LARGE.y + 74
const CONTEXT_WIDTH = LARGE.size * RAIN_CONTEXT.length
const LEFT = CENTER.x - LARGE.size * (RAIN_CONTEXT.length + 1) / 2
const BLANK = { x: LEFT + CONTEXT_WIDTH + 7, y: LARGE.y + LARGE.size * 0.24, width: LARGE.size * 0.93, englishWidth: 190 }

const placement = useTween(() => props.raised ? RAISED : LARGE, { duration: DURATION.move })
const sentenceX = computed(() => CENTER.x - placement.value.size * (RAIN_CONTEXT.length + 1) / 2)
const englishWidth = useTween(() => props.english ? BLANK.englishWidth : 0)
</script>

<template>
  <Fade :show="show">
    <RainSentence :x="sentenceX" :y="placement.y" :size="placement.size" :answer="answer && !english" />
    <Fade :show="reads">
      <path
        :d="`M${LEFT + 4} ${BLANK.y + 6}v8h${CONTEXT_WIDTH - 14}v-8`"
        fill="none"
        stroke="var(--google-gray)"
        stroke-width="2"
      />
      <text class="t-body middle" :x="LEFT + CONTEXT_WIDTH / 2" :y="LABEL_Y">讀中文</text>
    </Fade>
    <Fade :show="predicts && !english">
      <text class="t-body middle" :x="BLANK.x + BLANK.width / 2" :y="LABEL_Y">預測中文</text>
    </Fade>
    <Fade :show="english">
      <line
        :x1="BLANK.x"
        :x2="BLANK.x + englishWidth"
        :y1="BLANK.y"
        :y2="BLANK.y"
        stroke="var(--lang-en)"
        stroke-width="6"
        stroke-linecap="round"
      />
      <text class="t-body middle" :x="BLANK.x + BLANK.englishWidth / 2" :y="LABEL_Y">預測英文</text>
    </Fade>
  </Fade>
</template>
