<script setup lang="ts">
import { useTween } from '../../../composables/useTween'
import Fade from '../../stage/Fade.vue'
import { AXIS } from './timeAxis'
import { GEOMETRY_STOP } from './timelineLayout'

/** The stop the talk continues from: "Seen Through Geometry", in the accent colour */
const props = defineProps<{ show: boolean, grown: boolean }>()

const { x, titleY } = GEOMETRY_STOP
const radius = useTween(() => props.grown ? GEOMETRY_STOP.grownRadius : GEOMETRY_STOP.radius)
</script>

<template>
  <Fade :show="show">
    <line :x1="x" :x2="x" :y1="AXIS.y" :y2="titleY + 12" stroke="var(--cerulean)" stroke-width="1.5" />
    <circle :cx="x" :cy="AXIS.y" :r="radius" fill="var(--cerulean)" />
    <text class="t-heading middle title" :x="x" :y="titleY">Seen Through Geometry</text>
  </Fade>
</template>

<style scoped>
.stage-root svg .title {
  fill: var(--cerulean);
}
</style>
