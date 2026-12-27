<script setup lang="ts">
import type { PlacedQuestion } from './questionLayout'
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'
import { CENTER, STAGE } from '../../stage/layout'
import { QUESTIONS, SCATTER_DISTANCE } from './questionLayout'

/**
 * All open questions at one moment of the camera move. Every line is drawn once
 * as a picture and only the pictures move: laying out a hundred lines of text
 * for each frame is too slow.
 */
const props = defineProps<{
  /** Magnification around the centre; 1 = everything in view */
  zoom: number
  /** Milliseconds since the camera started to pull back */
  elapsed: number
  /** 0 = every question in its place, 1 = all of them driven off the slide */
  scatter: number
}>()

/** Canvas pixels per stage unit */
const RESOLUTION = 2.5
/** The pictures are larger than needed at the end, because the camera starts close */
const SPRITE_RESOLUTION = RESOLUTION * 1.6
const FADE = 450
const PADDING = 4

const canvas = useTemplateRef('canvas')
let sprites: HTMLCanvasElement[] = []

function drawSprite({ text, size }: PlacedQuestion, family: string, color: string) {
  const sprite = document.createElement('canvas')
  const context = sprite.getContext('2d')!
  const font = `500 ${size * SPRITE_RESOLUTION}px ${family}`
  context.font = font
  sprite.width = Math.ceil(context.measureText(text).width + 2 * PADDING)
  sprite.height = Math.ceil(size * SPRITE_RESOLUTION * 1.4)
  // Changing the size resets the context
  context.font = font
  context.fillStyle = color
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, sprite.width / 2, sprite.height / 2)
  return sprite
}

function paint() {
  const context = canvas.value?.getContext('2d')
  if (!context)
    return
  const { width, height } = context.canvas
  context.clearRect(0, 0, width, height)
  context.imageSmoothingQuality = 'high'
  const scale = props.zoom * RESOLUTION / SPRITE_RESOLUTION
  // Only the distances grow, not the text, so the questions move apart
  const spread = props.zoom * SCATTER_DISTANCE ** props.scatter
  sprites.forEach((sprite, i) => {
    const { x, y, opacity, delay } = QUESTIONS[i]
    const visible = Math.min(Math.max((props.elapsed - delay) / FADE, 0), 1)
    const w = sprite.width * scale
    const h = sprite.height * scale
    const left = (CENTER.x + (x - CENTER.x) * spread) * RESOLUTION - w / 2
    const top = (CENTER.y + (y - CENTER.y) * spread) * RESOLUTION - h / 2
    if (!visible || left > width || top > height || left + w < 0 || top + h < 0)
      return
    context.globalAlpha = opacity * visible
    context.drawImage(sprite, left, top, w, h)
  })
}

let isMounted = true
onMounted(async () => {
  const style = getComputedStyle(canvas.value!)
  const family = style.fontFamily
  const color = style.color
  // The Chinese font comes in slices, which load only for the characters asked for
  await document.fonts.load(`500 20px ${family}`, QUESTIONS.map(q => q.text).join('')).catch(() => {})
  if (!isMounted)
    return
  sprites = QUESTIONS.map(question => drawSprite(question, family, color))
  paint()
})
onUnmounted(() => {
  isMounted = false
  sprites = []
})
watch(() => [props.zoom, props.elapsed, props.scatter], paint)
</script>

<template>
  <canvas ref="canvas" class="questions" :width="STAGE.width * RESOLUTION" :height="STAGE.height * RESOLUTION" />
</template>

<style scoped>
.questions {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  color: var(--google-ink);
  font-family: var(--deck-font-sans);
}
</style>
