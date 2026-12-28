<script setup lang="ts">
import PinMark from '../geometry/PinMark.vue'
import { arrowPath } from './arrow'

/**
 * Why a frozen embedding is not enough: as long as 「書」 is a candidate, every
 * training step turns the output vector h away from it. Illustration only.
 */
const CASES = [
  { id: 'unmasked', y: 0, title: '未遮罩', masked: false, note: '「書」每一步都是錯誤答案' },
  { id: 'masked', y: 145, title: '訓練時 Softmax Masking', masked: true, note: '評測時恢復完整詞表' },
]

/** Candidates of the softmax; `width` stands for the probability */
const CANDIDATES = [
  { word: 'book', width: 96, color: 'var(--lang-en)' },
  { word: 'libro', width: 60, color: 'var(--lang-es)' },
  { word: 'Buch', width: 48, color: 'var(--lang-de)' },
  { word: 'книга', width: 40, color: 'var(--lang-ru)' },
  { word: '書', width: 24, color: 'var(--lang-zh)', unseen: true },
]
const candidateY = (i: number) => 38 + i * 17

const ORIGIN = [40, 114] as const
const SHU = [130, 94] as const
const H = [112, 64] as const
const H_PUSHED = [66, 40] as const
</script>

<template>
  <svg class="dense-svg" viewBox="0 0 460 280" role="img" aria-label="未遮罩時模型要壓低「書」的分數，只能把輸出向量 h 從「書」轉開；訓練時遮罩就不會">
    <line x2="460" y1="139" y2="139" stroke="var(--google-border)" />

    <g v-for="item in CASES" :key="item.id" :transform="`translate(0 ${item.y})`">
      <text class="strong" x="0" y="16">{{ item.title }}</text>
      <text class="small muted" x="240" y="16">訓練時的 softmax 候選</text>

      <!-- The output vector and the frozen row of 「書」 -->
      <g fill="none" stroke-width="2">
        <path :d="arrowPath(...ORIGIN, ...SHU)" stroke="var(--lang-zh)" />
        <template v-if="item.masked">
          <path :d="arrowPath(...ORIGIN, ...H)" stroke="var(--google-ink)" />
        </template>
        <template v-else>
          <path :d="arrowPath(...ORIGIN, ...H)" stroke="var(--google-gray)" stroke-dasharray="4 3" />
          <path :d="arrowPath(...ORIGIN, ...H_PUSHED)" stroke="var(--google-ink)" />
          <path :d="arrowPath(107, 56, 77, 40)" stroke="var(--google-red)" />
        </template>
      </g>
      <text class="strong" x="136" y="99" :style="{ fill: 'var(--lang-zh-dark)' }">書</text>
      <PinMark :x="160" :y="94" :size="15" />
      <text class="small muted" x="136" y="117">Embedding 已凍結</text>
      <template v-if="item.masked">
        <text class="strong" x="119" y="65">h</text>
        <text class="small muted" x="131" y="65">不再被推開</text>
      </template>
      <template v-else>
        <text class="strong end" x="59" y="42">h</text>
        <text class="small" x="101" y="43" :style="{ fill: 'var(--google-red)' }">更新把 h 轉開</text>
      </template>

      <g v-for="(candidate, i) in CANDIDATES" :key="candidate.word" :transform="`translate(240 ${candidateY(i)})`">
        <text class="small" y="4" :style="candidate.unseen && { fill: 'var(--lang-zh-dark)' }">{{ candidate.word }}</text>
        <template v-if="candidate.unseen && item.masked">
          <rect x="44" y="-4.5" :width="candidate.width" height="9" fill="white" stroke="var(--google-gray)" stroke-dasharray="3 2" />
          <text class="small muted" :x="52 + candidate.width" y="4">−∞，不參與競爭</text>
        </template>
        <template v-else>
          <rect x="44" y="-4.5" :width="candidate.width" height="9" :fill="candidate.color" />
          <text v-if="candidate.unseen" class="small" :x="52 + candidate.width" y="4" :style="{ fill: 'var(--google-red)' }">在分母裡，分數被壓低</text>
        </template>
      </g>
      <text class="small muted" x="240" y="130">{{ item.note }}</text>
    </g>
  </svg>
</template>
