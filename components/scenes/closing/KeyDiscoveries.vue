<script setup lang="ts">
import type { FilmPart } from '../../geometry/filmstrip'
import type { Score } from '../../../data/geometry'
import { chinese, english, lookup } from '../../../data/geometry'
import { FILM_PARTS, FILM_QUESTIONS } from '../../geometry/filmstrip'
import Fade from '../../stage/Fade.vue'
import { MARGIN, STAGE } from '../../stage/layout'

/** The key discoveries of the November work, grouped by the four parts of the filmstrip */
defineProps<{
  /** Number of parts shown */
  shown: number
}>()

const COLUMN_GAP = 40
const CELL_WIDTH = (STAGE.width - 2 * MARGIN - COLUMN_GAP) / 2
const cellX = (i: number) => MARGIN + (i % 2) * (CELL_WIDTH + COLUMN_GAP)
const cellY = (i: number) => 142 + Math.floor(i / 2) * 196

const format = (score: Score) => `${score.approx ? '約 ' : ''}${score.value.toFixed(2)}`
const change = (from: Score, to: Score) => `${format(from)} → ${format(to)} BPB`
const english_ = (scores: { unrelated: Score, correct: Score }) => `預測英文：${change(scores.unrelated, scores.correct)}`

const DISCOVERIES: Record<FilmPart, { claim: string, evidence: string }[]> = {
  1: [
    { claim: '沒讀過中文的 Transformer 也用得上中文', evidence: english_(english.frozen) },
    { claim: '靠的是每個字原本配到的向量', evidence: `打亂配對後：${change(english.frozenShuffle.unrelated, english.frozenShuffle.correct)}` },
  ],
  2: [
    { claim: '查得到翻譯，模型不一定會用', evidence: `命中率 ${lookup.masked.enToZh}%，打亂配對只 ${change(chinese.masked.original, chinese.masked.shuffle)}` },
    { claim: '向量的長度也重要', evidence: `放大中文輸入：${change(chinese.masked.original, chinese.maskedScaled.original)}` },
  ],
  3: [
    { claim: '只讀英文的 Transformer 也用得上中文', evidence: english_(english.englishOnly) },
    { claim: '讀過四種語言的，從中文得到的幫助更多', evidence: '兩個 seed 都是如此' },
  ],
  4: [
    { claim: '借來的 Qwen3 Embedding 也用得上', evidence: english_(english.qwen) },
    { claim: '把中文向量搬到訓練語言的中心，選字更準', evidence: `自訓 ${change(chinese.frozen.original, chinese.frozenCentered.byFrequency)}，Qwen3 ${format(chinese.qwen.original)} → ${format(chinese.qwen.centered)}` },
  ],
}
/** The two lines of the filmstrip question; a space where the first does not end in punctuation */
const question = (part: FilmPart) => FILM_QUESTIONS[part].join(/[，、]$/.test(FILM_QUESTIONS[part][0]) ? '' : ' ')
</script>

<template>
  <g>
    <Fade :show="shown > 0">
      <text class="t-title" :x="MARGIN" y="84">Key Discoveries</text>
    </Fade>

    <Fade v-for="(part, i) in FILM_PARTS" :key="part" :show="shown > i" :delay="200" :dy="12">
      <g :transform="`translate(${cellX(i)} ${cellY(i)})`">
        <circle cx="11" cy="-5" r="11" fill="var(--google-ink)" />
        <text class="t-note on-color middle" x="11" y="0">{{ part }}</text>
        <text class="t-note muted" x="32" y="0">{{ question(part) }}</text>
        <g v-for="(item, j) in DISCOVERIES[part]" :key="item.claim" :transform="`translate(0 ${42 + j * 68})`">
          <text class="claim">{{ item.claim }}</text>
          <text class="t-note muted" y="24">{{ item.evidence }}</text>
        </g>
      </g>
    </Fade>
  </g>
</template>

<style scoped>
.claim {
  font-size: 18px;
  font-weight: 600;
}
</style>
