<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'

/** One arrow. Length in SVG units, angle in degrees above the horizontal. */
const props = withDefaults(defineProps<{
  x: number
  y: number
  length: number
  angle: number
  color: string
  thickness?: number
  label?: string
}>(), { thickness: 5, label: undefined })

const LABEL_GAP = 24
const LABEL_SIZE = 30

const v = useTween(() => ({ length: props.length, angle: props.angle }), { duration: DURATION.move })

const shape = computed(() => {
  const radians = v.value.angle * Math.PI / 180
  const [cos, sin] = [Math.cos(radians), Math.sin(radians)]
  const { length } = v.value
  const head = props.thickness * 3
  const half = props.thickness * 1.4
  const at = (along: number, across = 0) => ({
    x: along * cos - across * sin,
    y: -along * sin - across * cos,
  })
  const [left, right] = [at(length - head, half), at(length - head, -half)]
  return {
    shaft: at(Math.max(length - head * 0.7, 0)),
    head: `M${at(length).x} ${at(length).y}L${left.x} ${left.y}L${right.x} ${right.y}Z`,
    label: at(length + LABEL_GAP),
  }
})
</script>

<template>
  <g :transform="`translate(${x} ${y})`">
    <line x1="0" y1="0" :x2="shape.shaft.x" :y2="shape.shaft.y" :style="{ stroke: color }" :stroke-width="thickness" stroke-linecap="round" />
    <path :d="shape.head" :style="{ fill: color }" />
    <text v-if="label" class="middle" :x="shape.label.x" :y="shape.label.y" dominant-baseline="central" :font-size="LABEL_SIZE" font-weight="500">{{ label }}</text>
  </g>
</template>
