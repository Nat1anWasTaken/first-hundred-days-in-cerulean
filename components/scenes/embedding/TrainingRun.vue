<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { TRAINING } from '../../../data/experiments'
import { SIDE } from './layout'

/** Training progress of the baseline that was stopped and started again. Not to scale. */
const props = defineProps<{ progress: 'stopped' | 'rewound' | 'running' | 'finished', evaluating: boolean }>()

const NAME_Y = 104
const LINE_Y = 134
const LABEL_Y = 163
/** Share of the line at which the first run was stopped */
const STOP = 0.34

const POSITION = { stopped: STOP, rewound: 0, running: 0.8, finished: 1 }
const position = useTween(() => POSITION[props.progress], { duration: DURATION.slow })
const xOf = (share: number) => SIDE.x + share * SIDE.width
</script>

<template>
  <g stroke-linecap="round">
    <text class="t-heading" :x="SIDE.x" :y="NAME_Y">四語基準組</text>
    <line :x1="xOf(0)" :x2="xOf(1)" :y1="LINE_Y" :y2="LINE_Y" stroke="var(--stage-line)" stroke-width="5" />
    <line :x1="xOf(0)" :x2="xOf(position)" :y1="LINE_Y" :y2="LINE_Y" stroke="var(--google-ink)" stroke-width="5" />
    <line :x1="xOf(STOP)" :x2="xOf(STOP)" :y1="LINE_Y - 9" :y2="LINE_Y + 9" stroke="var(--google-muted)" stroke-width="2" />
    <circle :cx="xOf(position)" :cy="LINE_Y" r="8" fill="var(--google-ink)" />
    <text class="t-label middle" :class="{ muted: progress !== 'stopped' }" :x="xOf(STOP)" :y="LABEL_Y">第 {{ TRAINING.stoppedAtStep }} 步</text>
    <text class="t-label end" :x="xOf(1)" :y="LABEL_Y" :style="{ opacity: evaluating ? 1 : 0, transition: 'opacity var(--motion-fade) ease' }">評測</text>
  </g>
</template>
