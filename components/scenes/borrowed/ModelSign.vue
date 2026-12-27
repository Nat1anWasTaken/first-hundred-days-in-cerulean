<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { FOUR_LANGUAGES } from '../../../data/languages'
import ModelGlyph from '../../geometry/ModelGlyph.vue'
import Fade from '../../stage/Fade.vue'

/**
 * Small sign of one of the two compared models. `embeddingOnly` keeps just the
 * table and moves the name above it. Origin: left edge at half height.
 */
const props = defineProps<{
  x: number
  y: number
  name: string
  embedding: 'multilingual' | 'qwen'
  embeddingOnly?: boolean
}>()

const place = useTween(() => [props.x, props.y], { duration: DURATION.move })
const namePlace = useTween(() => props.embeddingOnly ? [0, -38] : [120, -3])
</script>

<template>
  <g :transform="`translate(${place[0]} ${place[1]})`">
    <ModelGlyph :embedding="embedding" :languages="FOUR_LANGUAGES" pinned :show-transformer="!embeddingOnly" />
    <text class="t-label" :x="namePlace[0]" :y="namePlace[1]">{{ name }}</text>
    <Fade :show="!embeddingOnly">
      <text class="t-note muted" x="120" y="17">四語重練</text>
    </Fade>
  </g>
</template>
