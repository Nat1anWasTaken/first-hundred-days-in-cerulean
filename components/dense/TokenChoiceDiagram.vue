<script setup lang="ts">
/**
 * The error of the next token in two steps: how much probability the language
 * gets, then how much of that the right word gets. Illustration, not measured.
 */
const BAND = { x: 72, width: 398, height: 28 }
const LANGUAGE_Y = 34
const WORD_Y = 108

const LANGUAGES = [
  { label: 'en', share: 0.26, color: 'var(--lang-en)' },
  { label: 'es', share: 0.14, color: 'var(--lang-es)', darkText: true },
  { label: 'de', share: 0.14, color: 'var(--lang-de)' },
  { label: 'ru', share: 0.14, color: 'var(--lang-ru)' },
  { label: '中文', share: 0.32, color: 'var(--lang-zh)', target: true },
]
const WORDS = [
  { label: '弟弟', share: 0.42, color: 'var(--lang-zh-dark)', target: true },
  { label: '妹妹', share: 0.26, color: 'var(--google-blue-soft)', darkText: true },
  { label: '朋友', share: 0.2, color: 'var(--google-blue-soft)', darkText: true },
  { label: '雨', share: 0.12, color: 'var(--google-blue-soft)', darkText: true },
]

function placed<T extends { share: number }>(items: T[]) {
  let x = BAND.x
  return items.map((item) => {
    const width = item.share * BAND.width
    const result = { ...item, x, width }
    x += width
    return result
  })
}

const BANDS = [
  { title: '選語言', y: LANGUAGE_Y, segments: placed<(typeof LANGUAGES)[number]>(LANGUAGES) },
  { title: '詞內選字', y: WORD_Y, segments: placed<(typeof WORDS)[number]>(WORDS) },
]

/** The Chinese part of the first band opens up into the whole second band */
const chinese = BANDS[0].segments.find(s => s.target)!
const right = BAND.x + BAND.width
const funnel = `M${chinese.x + 1} ${LANGUAGE_Y + BAND.height}H${right - 1}V${WORD_Y}H${BAND.x + 1}Z`
</script>

<template>
  <svg class="dense-svg" viewBox="0 0 470 146" role="img" aria-label="猜下一個詞「弟弟」：先看中文分到多少機率，再看中文裡「弟弟」佔多少">
    <text :x="BAND.x" y="17">姐姐把書借給<tspan class="strong" dx="4" :style="{ fill: 'var(--lang-zh-dark)' }">＿＿</tspan></text>

    <path :d="funnel" fill="var(--google-blue-soft)" opacity="0.6" />

    <g v-for="band in BANDS" :key="band.title">
      <text class="strong" x="0" :y="band.y + BAND.height / 2 + 4.5">{{ band.title }}</text>
      <g v-for="segment in band.segments" :key="segment.label">
        <rect :x="segment.x + 1" :y="band.y" :width="segment.width - 2" :height="BAND.height" rx="3" :fill="segment.color" />
        <text
          class="middle"
          :class="{ strong: segment.target }"
          :x="segment.x + segment.width / 2"
          :y="band.y + BAND.height / 2 + 4.5"
          :style="{ fill: segment.darkText ? 'var(--google-ink)' : 'white' }"
        >{{ segment.label }}</text>
      </g>
    </g>
  </svg>
</template>
