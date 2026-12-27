<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { MARGIN, STAGE } from '../../stage/layout'

/** Progress of a training run from start to end. Not to scale. */
const props = defineProps<{ /** 0–1 */ progress: number }>()

const LINE_Y = 52
const LABEL_Y = LINE_Y + 32
const RIGHT = STAGE.width - MARGIN
const progress = useTween(() => props.progress, { duration: DURATION.slow })
const dotX = (share: number) => MARGIN + share * (RIGHT - MARGIN)
</script>

<template>
  <g stroke-linecap="round">
    <line :x1="MARGIN" :x2="RIGHT" :y1="LINE_Y" :y2="LINE_Y" stroke="var(--stage-line)" stroke-width="5" />
    <line :x1="MARGIN" :x2="dotX(progress)" :y1="LINE_Y" :y2="LINE_Y" stroke="var(--google-ink)" stroke-width="5" />
    <circle :cx="dotX(progress)" :cy="LINE_Y" r="8" fill="var(--google-ink)" />
    <text class="t-label muted" :x="MARGIN" :y="LABEL_Y">訓練起點</text>
    <text class="t-label muted end" :x="RIGHT" :y="LABEL_Y">訓練結束</text>
  </g>
</template>
