<script setup lang="ts">
import PinMark from '../geometry/PinMark.vue'
import { BOOK_INDEX, ENGLISH_WORDS } from '../../data/prompts'
import { arrowPath } from './arrow'

/**
 * How the retrained model breaks the alignment, one change per click.
 * Steps: 0 Frozen while it predicts 「book」, 1 the mask removed, 2 the
 * embedding unfrozen so that the update also moves 「書」 itself, 3 the training data.
 * Angles and lengths are illustrative.
 */
const props = defineProps<{ step: number }>()

const ORIGIN = { x: 150, y: 286 }
/** Counterclockwise from the x axis, in degrees */
const point = (angle: number, length: number) => {
  const radians = angle * Math.PI / 180
  return [ORIGIN.x + Math.cos(radians) * length, ORIGIN.y - Math.sin(radians) * length] as const
}

const BOOK = point(36, 250)
const H = point(26, 190)
const SHU_LENGTH = 220
const SHU_ANGLE = { before: 50, after: 112 }
const shuBefore = point(SHU_ANGLE.before, SHU_LENGTH)
const shuAfter = point(SHU_ANGLE.after, SHU_LENGTH)
const SHU_PATH = arrowPath(ORIGIN.x, ORIGIN.y, ...shuBefore)

/** The pushed vector turns about the origin; its label travels along */
const moved = () => props.step >= 2
const turn = () => ({
  transform: moved() ? `rotate(${SHU_ANGLE.before - SHU_ANGLE.after}deg)` : 'none',
  transformOrigin: `${ORIGIN.x}px ${ORIGIN.y}px`,
  transition: 'transform 900ms var(--motion-ease)',
})
const LABEL_OFFSET = [-28, -8] as const
const label = () => ({
  transform: moved() ? `translate(${shuAfter[0] - shuBefore[0]}px, ${shuAfter[1] - shuBefore[1]}px)` : 'none',
  transition: 'transform 900ms var(--motion-ease)',
})

/** Path of the push, along a circle around the origin */
const ARC_RADIUS = 150
const arcFrom = point(58, ARC_RADIUS)
const arcTo = point(104, ARC_RADIUS)
const arcNear = point(98, ARC_RADIUS)
const ARC = `M${arcFrom[0]} ${arcFrom[1]}A${ARC_RADIUS} ${ARC_RADIUS} 0 0 0 ${arcTo[0]} ${arcTo[1]}`
const ARC_HEAD = arrowPath(...arcNear, ...arcTo, 8)
const arcLabel = point(81, ARC_RADIUS + 12)

const CAPTIONS = [
  { text: 'Frozen：「書」凍結，就在 book 旁邊', from: 0, to: 0 },
  { text: '模型要壓低「書」的分數，但詞向量仍凍結', from: 1, to: 1 },
  { text: '解凍後，「書」的向量也會被更新', from: 2, to: 3 },
]

const sentence = `… ${ENGLISH_WORDS.slice(BOOK_INDEX - 3, BOOK_INDEX).join(' ')}`
const PANEL_X = 480
const CANDIDATES = [
  { word: 'book', width: 150, color: 'var(--lang-en)', answer: true },
  { word: 'libro', width: 70, color: 'var(--lang-es)' },
  { word: 'Buch', width: 56, color: 'var(--lang-de)' },
  { word: 'книга', width: 44, color: 'var(--lang-ru)' },
  { word: '書', width: 32, color: 'var(--lang-zh)', unseen: true },
]
const candidateY = (i: number) => 116 + i * 36

/** Same proportions as the bars of the setup slide; Chinese gets none */
const DATA = [
  { label: 'en 8B', size: 8, color: 'var(--lang-en)' },
  { label: 'es 4B', size: 4, color: 'var(--lang-es)', darkText: true },
  { label: 'de 4B', size: 4, color: 'var(--lang-de)' },
  { label: 'ru 4B', size: 4, color: 'var(--lang-ru)' },
]
const DATA_BAR = { x: 300, y: 372, width: 520, height: 30 }
const UNIT = DATA_BAR.width / 22
const dataSegments = DATA.reduce<{ x: number, width: number, item: typeof DATA[number] }[]>((placed, item) => {
  const x = placed.length ? placed.at(-1)!.x + placed.at(-1)!.width : DATA_BAR.x
  return [...placed, { x, width: item.size * UNIT, item }]
}, [])
const chineseX = DATA_BAR.x + 20 * UNIT
</script>

<template>
  <svg class="dense-svg break-alignment" viewBox="0 0 884 412" role="img" aria-label="拿掉 Softmax Masking 後「書」成為錯誤候選，解凍 Embedding 後「書」的向量也會被更新，離開 book">
    <text class="muted" x="0" y="20">向量空間（示意）</text>

    <!-- The output while predicting 「book」 and the row of 「book」 -->
    <path :d="arrowPath(ORIGIN.x, ORIGIN.y, ...BOOK)" fill="none" stroke="var(--lang-en)" stroke-width="3" />
    <text class="vector" :x="BOOK[0] + 8" :y="BOOK[1] + 4" :style="{ fill: 'var(--lang-en-dark)' }">book</text>
    <path :d="arrowPath(ORIGIN.x, ORIGIN.y, ...H)" fill="none" stroke="var(--google-ink)" stroke-width="2" />
    <text class="vector" :x="H[0] + 8" :y="H[1] + 10">h</text>
    <text class="small muted" :x="H[0] + 26" :y="H[1] + 10">輸出</text>

    <Fade :show="step >= 2">
      <path :d="SHU_PATH" fill="none" stroke="var(--lang-zh)" stroke-width="2" stroke-dasharray="5 4" opacity="0.45" />
      <path :d="ARC" fill="none" stroke="var(--google-red)" stroke-width="2.5" />
      <path :d="ARC_HEAD" fill="none" stroke="var(--google-red)" stroke-width="2.5" />
      <text class="push" :x="arcLabel[0]" :y="arcLabel[1]">更新</text>
    </Fade>

    <g :style="turn()">
      <path :d="SHU_PATH" fill="none" stroke="var(--lang-zh)" stroke-width="3" />
    </g>
    <g :style="label()">
      <text class="vector" :x="shuBefore[0] + LABEL_OFFSET[0]" :y="shuBefore[1] + LABEL_OFFSET[1]" :style="{ fill: 'var(--lang-zh-dark)' }">書</text>
      <Fade :show="step < 2">
        <PinMark :x="shuBefore[0] + 16" :y="shuBefore[1] - 12" :size="20" />
      </Fade>
    </g>

    <Fade v-for="caption in CAPTIONS" :key="caption.from" :show="step >= caption.from && step <= caption.to">
      <text class="caption" x="0" y="326">{{ caption.text }}</text>
    </Fade>

    <!-- The softmax while predicting 「book」 -->
    <text class="muted" :x="PANEL_X" y="20">訓練時的 softmax 候選</text>
    <text class="sentence" :x="PANEL_X" y="64">{{ sentence }} <tspan class="blank">＿＿</tspan></text>
    <text class="small muted" :x="PANEL_X" y="90">正解是 book</text>
    <g v-for="(candidate, i) in CANDIDATES" :key="candidate.word" :transform="`translate(${PANEL_X} ${candidateY(i)})`">
      <text class="word" y="6" :style="candidate.unseen && { fill: 'var(--lang-zh-dark)' }">{{ candidate.word }}</text>
      <template v-if="candidate.unseen">
        <Fade :show="step === 0">
          <rect x="70" y="-10" :width="candidate.width" height="20" fill="white" stroke="var(--google-gray)" stroke-dasharray="3 2" />
          <text class="note muted" :x="80 + candidate.width" y="6">遮罩：不列入候選</text>
        </Fade>
        <Fade :show="step >= 1">
          <rect x="70" y="-10" :width="candidate.width" height="20" :fill="candidate.color" />
          <text class="note" :x="80 + candidate.width" y="6" :style="{ fill: 'var(--google-red)' }">在候選裡，但從不是正解</text>
        </Fade>
      </template>
      <template v-else>
        <rect x="70" y="-10" :width="candidate.width" height="20" :fill="candidate.color" />
        <text v-if="candidate.answer" class="note strong" :x="80 + candidate.width" y="6">✓</text>
      </template>
    </g>

    <Fade :show="step >= 3">
      <line x1="0" x2="884" y1="346" y2="346" stroke="var(--google-border)" />
      <text class="strong" x="0" :y="DATA_BAR.y + 14">從同一張 Multilingual 表重練</text>
      <text class="small muted" x="0" :y="DATA_BAR.y + 34">300M Transformer · 四語共 20B tokens</text>
      <g v-for="segment in dataSegments" :key="segment.item.label">
        <rect :x="segment.x + 1" :y="DATA_BAR.y" :width="segment.width - 2" :height="DATA_BAR.height" rx="3" :fill="segment.item.color" />
        <text class="data middle" :x="segment.x + segment.width / 2" :y="DATA_BAR.y + 20" :style="{ fill: segment.item.darkText ? 'var(--google-ink)' : 'white' }">{{ segment.item.label }}</text>
      </g>
      <rect :x="chineseX + 1" :y="DATA_BAR.y" :width="2 * UNIT - 2" :height="DATA_BAR.height" rx="3" fill="white" stroke="var(--google-gray)" stroke-dasharray="4 3" />
      <text class="data muted" :x="chineseX + 2 * UNIT + 8" :y="DATA_BAR.y + 20">中文 0</text>
    </Fade>
  </svg>
</template>

<style scoped>
.break-alignment {
  margin: auto 0;
}

.break-alignment text {
  font-size: 16px;
}

.break-alignment .vector {
  font-size: 22px;
  font-weight: 600;
}

.break-alignment .push {
  fill: var(--google-red);
  font-size: 16px;
  font-weight: 600;
  text-anchor: middle;
}

.break-alignment .caption {
  fill: var(--google-ink);
  font-size: 18px;
  font-weight: 600;
}

.break-alignment .sentence {
  font-size: 22px;
}

.break-alignment .blank {
  fill: var(--lang-en-dark);
  font-weight: 600;
}

.break-alignment .word {
  font-size: 18px;
}

.break-alignment .note {
  font-size: 15px;
}

.break-alignment .small {
  font-size: 14px;
}

.break-alignment .data {
  font-size: 14px;
}
</style>
