<script setup lang="ts">
import { computed, onMounted, useTemplateRef, watch } from 'vue'
import { SKY_STOPS } from '../../../data/starfield'
import { STAGE } from '../../stage/layout'
import { project, skyCamera } from './skyCamera'
import { paintSky } from './starfieldPainter'

/**
 * The closing sky at one camera position. Everything follows from `progress`:
 * 0 … 3 = the four stops of data/starfield.ts, fractions in between.
 */
const props = defineProps<{ progress: number }>()

/** Fixed resolution, independent of window size, visibility and pixel ratio */
const PIXELS_PER_UNIT = 2
/** How much names grow when the camera is close (clusters: 1) */
const NAME_BY_ZOOM = 0.45
const LINE_HEIGHT = 1.12

const camera = computed(() => skyCamera(props.progress))

const canvas = useTemplateRef('canvas')
function paint() {
  const context = canvas.value?.getContext('2d')
  if (context)
    paintSky(context, camera.value, PIXELS_PER_UNIT)
}
onMounted(paint)
watch(camera, paint)

/** Names of a stop light up during the second half of the way towards it */
const arrival = (stop: number) => Math.min(Math.max((props.progress - stop + 0.6) / 0.6, 0), 1)

const names = computed(() => SKY_STOPS.flatMap((stop, tier) => {
  const scale = camera.value.zoom ** NAME_BY_ZOOM
  return stop.fields.map((field) => {
    const { x, y } = project(field.x, field.y, camera.value)
    const gap = 12 * camera.value.zoom ** 0.85
    const top = field.above
      ? -gap / scale - (field.name.length - 1) * stop.size * LINE_HEIGHT
      : gap / scale + stop.size * 0.8
    return {
      id: field.name.join(' '),
      lines: field.name.map((text, i) => ({ text, y: top + i * stop.size * LINE_HEIGHT })),
      size: stop.size,
      opacity: stop.opacity * arrival(tier),
      transform: `translate(${x} ${y}) scale(${scale})`,
    }
  })
}))
</script>

<template>
  <div class="sky">
    <canvas ref="canvas" :width="STAGE.width * PIXELS_PER_UNIT" :height="STAGE.height * PIXELS_PER_UNIT" />
    <svg :viewBox="`0 0 ${STAGE.width} ${STAGE.height}`">
      <text
        v-for="name in names"
        :key="name.id"
        class="name middle"
        :transform="name.transform"
        :font-size="name.size"
        :opacity="name.opacity"
      >
        <tspan v-for="line in name.lines" :key="line.text" x="0" :y="line.y">{{ line.text }}</tspan>
      </text>
    </svg>
  </div>
</template>

<style scoped>
.sky,
.sky > * {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.sky {
  background: #050b1e;
}

.stage-root svg .name {
  fill: #eaf0ff;
  font-family: var(--deck-font-serif);
  font-weight: 500;
  letter-spacing: 0.01em;
  /* Keeps the letters clear of the stars behind them */
  paint-order: stroke;
  stroke: rgb(7 14 36 / 50%);
  stroke-width: 1.6px;
  stroke-linejoin: round;
}
</style>
