<script setup lang="ts">
import { formatShare, LANGUAGE_SHARES } from '../../../data/languageShare'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'

/**
 * How much of the web and of the training data is Chinese. The scale can zoom
 * in on its left end, where the Chinese slice is.
 */
const props = defineProps<{
  /** Rows shown */
  shown: number
  /** Right end of the scale in percent */
  scaleMax: number
}>()

const BAR = { x: 350, width: 450, height: 16 }
const TOP = 112
const ROW_GAP = 36
const rowY = (i: number) => TOP + i * ROW_GAP
const BOTTOM = rowY(LANGUAGE_SHARES.length - 1) + 20

const barWidth = (share: number) => Math.min(share / props.scaleMax, 1) * BAR.width

const TICKS = [0, 0.2, 0.4, 0.6, 0.8, 1]
const tickLabel = (t: number) => `${Math.round(t * props.scaleMax)}%`
/** Tick labels only while the scale rests at one of its two ends */
const isResting = () => [100, 5].includes(props.scaleMax)
</script>

<template>
  <g>
    <defs>
      <clipPath id="share-bars">
        <rect :x="BAR.x" y="0" :width="BAR.width" height="551" />
      </clipPath>
    </defs>
    <Fade :show="shown > 0">
      <text class="t-label" :x="MARGIN" y="62">各資料來源的中文佔比</text>
      <text class="t-note" :x="BAR.x" y="62">
        <tspan class="zh">■</tspan> 公開或實測　<tspan class="zh estimate">■</tspan> 推估，多為 tokenizer 訓練資料
      </text>
      <g v-for="t in TICKS" :key="t">
        <line :x1="BAR.x + t * BAR.width" :x2="BAR.x + t * BAR.width" :y1="TOP - 22" :y2="BOTTOM" stroke="var(--stage-faint)" stroke-width="1.5" />
        <text class="t-note muted middle tick" :x="BAR.x + t * BAR.width" :y="BOTTOM + 20" :style="{ opacity: isResting() ? 1 : 0 }">{{ tickLabel(t) }}</text>
      </g>
    </Fade>

    <Fade v-for="(row, i) in LANGUAGE_SHARES" :key="row.id" :show="shown > i" :delay="i ? 150 + (i - 1) * 110 : 300">
      <g :transform="`translate(0 ${rowY(i)})`">
        <text class="t-label" :x="MARGIN" dominant-baseline="central">{{ row.name }}</text>
        <text class="t-note muted end" :x="BAR.x - 16" dominant-baseline="central">{{ row.note }}</text>
        <g clip-path="url(#share-bars)">
          <rect
            :x="BAR.x" :y="-BAR.height / 2" :width="BAR.width" :height="BAR.height"
            fill="var(--stage-faint)"
          />
          <rect
            :x="BAR.x" :y="-BAR.height / 2" :width="Math.max(barWidth(row.zh), 1.5)" :height="BAR.height"
            fill="var(--lang-zh)"
            :opacity="row.source === 'measured' || row.source === 'published' ? 1 : 0.6"
          />
        </g>
        <text class="t-label share" :x="BAR.x + BAR.width + 16" dominant-baseline="central">{{ formatShare(row) }}</text>
      </g>
    </Fade>
  </g>
</template>

<style scoped>
.tick {
  transition: opacity var(--motion-fade) ease;
}

.share {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.stage-root svg .estimate {
  opacity: 0.6;
}

.stage-root svg .zh,
.stage-root svg .share {
  fill: var(--lang-zh);
}
</style>
