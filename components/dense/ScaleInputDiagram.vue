<script setup lang="ts">
import { computed } from 'vue'
import { useStill } from './still'
import TweenArrow from './TweenArrow.vue'

/**
 * Lengths, not directions. Steps: 0 the angle between 「book」 and 「書」,
 * 1 suppose 「book」 only grew along its own direction (an assumption to show
 * what the cosine ignores, not a measured path; the measured fact is the RMS
 * ratio, shown from here on), 2 at inference the
 * Chinese input vector is scaled up along its direction, output untouched.
 * Step 3 belongs to the chart. Angles and lengths are illustrative; the
 * measured 5.6 is the RMS ratio of the groups, not of single words.
 */
const props = defineProps<{ step: number }>()
const still = useStill()

const ORIGIN = { x: 40, y: 268 }
const point = (angle: number, length: number) => {
  const radians = angle * Math.PI / 180
  return [ORIGIN.x + Math.cos(radians) * length, ORIGIN.y - Math.sin(radians) * length] as const
}

const BOOK_ANGLE = 22
const SHU_ANGLE = 40
const SHORT = 120
const LONG = 320

const bookLength = computed(() => props.step >= 1 ? LONG : SHORT)
const shuLength = computed(() => props.step >= 2 ? LONG : SHORT)

/** Labels travel with the tips */
const LABEL_OFFSET = { book: [6, 24], shu: [-30, -6] } as const
const labelStyle = (angle: number, length: number, offset: readonly [number, number]) => {
  const [x, y] = point(angle, length)
  return {
    transform: `translate(${x + offset[0]}px, ${y + offset[1]}px)`,
    transition: still.value ? 'none' : 'transform 900ms var(--motion-ease)',
  }
}

/** The angle between them, which never changes */
const THETA_RADIUS = 64
const thetaFrom = point(BOOK_ANGLE, THETA_RADIUS)
const thetaTo = point(SHU_ANGLE, THETA_RADIUS)
const thetaLabel = point((BOOK_ANGLE + SHU_ANGLE) / 2, THETA_RADIUS + 16)
</script>

<template>
  <svg class="dense-svg scale-input" viewBox="0 0 400 456" role="img" aria-label="假設 book 只沿原方向拉長、夾角不變；實測四語 RMS 約為中文 5.6 倍；推論時只把「書」的輸入向量沿原方向放大，輸出端不動">
    <text class="muted" x="0" y="20">向量空間（示意）</text>

    <TweenArrow :origin="ORIGIN" :angle="BOOK_ANGLE" :length="bookLength" color="var(--lang-en)" :still="still" />
    <TweenArrow :origin="ORIGIN" :angle="SHU_ANGLE" :length="shuLength" color="var(--lang-zh)" :still="still" />

    <path :d="`M${thetaFrom[0]} ${thetaFrom[1]}A${THETA_RADIUS} ${THETA_RADIUS} 0 0 0 ${thetaTo[0]} ${thetaTo[1]}`" fill="none" stroke="var(--google-ink)" stroke-width="1.5" />
    <text class="theta middle" :x="thetaLabel[0]" :y="thetaLabel[1] + 5">θ</text>

    <g :style="labelStyle(BOOK_ANGLE, bookLength, LABEL_OFFSET.book)">
      <text class="vector" x="0" y="0" :style="{ fill: 'var(--lang-en-dark)' }">book</text>
    </g>
    <g :style="labelStyle(SHU_ANGLE, shuLength, LABEL_OFFSET.shu)">
      <text class="vector" x="0" y="0" :style="{ fill: 'var(--lang-zh-dark)' }">書</text>
    </g>

    <!-- One caption per step -->
    <Fade :show="step === 0">
      <text class="caption" x="0" y="314">先看 book 和「書」的夾角</text>
    </Fade>
    <Fade :show="step === 1">
      <text class="caption" x="0" y="314">假設只把 book 沿原方向拉長</text>
      <text class="note" x="0" y="342">夾角 θ 沒變 → cosine 和查詞排名不變</text>
    </Fade>
    <Fade :show="step >= 2">
      <text class="caption" x="0" y="314">不重練：推論時把「書」沿原方向放大</text>
      <g transform="translate(0 330)">
        <rect width="400" height="64" rx="8" fill="#fafbfc" stroke="var(--google-border)" />
        <text class="note" x="14" y="26"><tspan class="strong">輸入端</tspan>（讀進中文）：放大到四語的尺度</text>
        <text class="note" x="14" y="52"><tspan class="strong">輸出端</tspan>（算分數）：不動</text>
      </g>
    </Fade>
    <!-- The measurement stays for the rest of the slide -->
    <Fade :show="step >= 1">
      <text class="note strong" x="0" y="426">實測：訓練後四語向量 RMS ≈ 中文的 5.6 倍</text>
      <text class="small muted" x="0" y="448">整群向量的 RMS 比，不是個別字；圖中長度、角度皆示意</text>
    </Fade>
  </svg>
</template>

<style scoped>
.scale-input text {
  font-size: 16px;
}

.scale-input .vector {
  font-size: 22px;
  font-weight: 600;
}

.scale-input .theta {
  font-size: 18px;
  font-style: italic;
}

.scale-input .caption {
  font-size: 18px;
  font-weight: 600;
}

.scale-input .note {
  font-size: 16px;
}

.scale-input .small {
  font-size: 13px;
}
</style>
