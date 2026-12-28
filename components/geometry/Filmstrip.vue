<script setup lang="ts">
import type { FilmPart } from './filmstrip'
import { computed } from 'vue'
import PictureStrip from '../stage/PictureStrip.vue'
import FilmPicture from './FilmPicture.vue'
import { FILM_GAP, FILM_MARGIN, FILM_PARTS, FILM_QUESTIONS } from './filmstrip'

/**
 * The map of the November story: four parts, each with its closing picture and
 * its question. Later parts stay empty and do not show their question yet.
 */
const props = withDefaults(defineProps<{
  parts?: FilmPart[]
  focus?: FilmPart | null
  /** Number of parts already told */
  done: number
  /** The part being entered or left, in a black frame */
  current?: FilmPart
  heading?: string
}>(), { parts: () => FILM_PARTS })

const cells = computed(() => props.parts.map(part => ({ lines: FILM_QUESTIONS[part] })))
</script>

<template>
  <PictureStrip
    :cells="cells" :focus="focus" :done="done" :current="current" :heading="heading"
    :margin="FILM_MARGIN" :gap="FILM_GAP"
  >
    <template v-for="(_, name) in $slots" :key="name" #[name]>
      <slot :name="name" />
    </template>
    <template #picture="{ part }">
      <FilmPicture :part="parts[part - 1]" />
    </template>
  </PictureStrip>
</template>
