<script setup lang="ts">
/**
 * The error of the next token in two parts: how much probability goes to
 * Chinese, then how much of that the right word gets. Shares are illustrative.
 *
 * Steps: 0 the sentence only, 1 the share of each language, 2 Chinese opened up.
 */
defineProps<{ step: number }>()

const BAND = { x: 196, width: 640, height: 46 }
const LANGUAGE_Y = 112
const WORD_Y = 262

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
  { title: '分給中文', y: LANGUAGE_Y, reveal: 1, segments: placed<(typeof LANGUAGES)[number]>(LANGUAGES) },
  { title: '中文候選內選字', y: WORD_Y, reveal: 2, segments: placed<(typeof WORDS)[number]>(WORDS) },
]

/** The Chinese part of the first band opens up into the whole second band */
const chinese = BANDS[0].segments.find(s => s.target)!
const answer = BANDS[1].segments.find(s => s.target)!
const right = BAND.x + BAND.width
const funnel = `M${chinese.x + 1} ${LANGUAGE_Y + BAND.height}H${right - 1}L${right - 1} ${WORD_Y}H${BAND.x + 1}Z`
</script>

<template>
  <svg class="dense-svg token-choice" viewBox="0 0 884 352" role="img" aria-label="猜下一個詞「弟弟」：先看中文分到多少機率，再看中文候選裡「弟弟」佔多少">
    <text class="sentence middle" x="442" y="44">姐姐把書借給<tspan class="blank" dx="6">＿＿</tspan></text>

    <Fade :show="step >= 2">
      <path :d="funnel" fill="var(--google-blue-soft)" opacity="0.7" />
    </Fade>

    <Fade v-for="band in BANDS" :key="band.title" :show="step >= band.reveal">
      <text class="band-title" x="0" :y="band.y + BAND.height / 2 + 7">{{ band.title }}</text>
      <g v-for="segment in band.segments" :key="segment.label">
        <rect :x="segment.x + 1" :y="band.y" :width="segment.width - 2" :height="BAND.height" rx="4" :fill="segment.color" />
        <text
          class="middle"
          :class="{ strong: segment.target }"
          :x="segment.x + segment.width / 2"
          :y="band.y + BAND.height / 2 + 7"
          :style="{ fill: segment.darkText ? 'var(--google-ink)' : 'white' }"
        >{{ segment.label }}</text>
      </g>
    </Fade>

    <Fade :show="step >= 1">
      <text class="note muted end" :x="right" :y="LANGUAGE_Y - 14">比例示意</text>
    </Fade>
    <Fade :show="step >= 2">
      <path
        :d="`M${answer.x + 2} ${WORD_Y + BAND.height + 10}V${WORD_Y + BAND.height + 18}H${answer.x + answer.width - 2}V${WORD_Y + BAND.height + 10}`"
        fill="none"
        stroke="var(--lang-zh-dark)"
        stroke-width="2"
      />
      <text class="answer middle" :x="answer.x + answer.width / 2" :y="WORD_Y + BAND.height + 44">正確答案佔的比例</text>
    </Fade>
  </svg>
</template>

<style scoped>
.token-choice text {
  font-size: 20px;
}

.token-choice .sentence {
  font-size: 32px;
}

.token-choice .blank {
  fill: var(--lang-zh-dark);
  font-weight: 600;
}

.token-choice .band-title {
  font-weight: 600;
}

.token-choice .note {
  font-size: 14px;
}

.token-choice .answer {
  fill: var(--lang-zh-dark);
  font-size: 18px;
  font-weight: 600;
}
</style>
