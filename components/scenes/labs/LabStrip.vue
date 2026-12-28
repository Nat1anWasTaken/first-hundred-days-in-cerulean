<script setup lang="ts">
import { GPT2_STORY, LLAMA_STORY } from '../../../data/labs'
import PictureStrip from '../../stage/PictureStrip.vue'
import LabStory from '../shared/LabStory.vue'
import MidtermPicture from '../shared/MidtermPicture.vue'
import PeriodSharePicture from './PeriodSharePicture.vue'

/** The map of September and October: the three labs the talk stops at, then the midterm project */
defineProps<{
  focus?: number | null
  done: number
  current?: number
}>()

const cells = [
  { lines: ['What Does GPT-2 Look At?'], note: '9/28 – 10/6' },
  { lines: ['GPT-2 Small'], note: '9/30 – 10/6' },
  { lines: ['Llama 3.2 1B'], note: '10/7 – 10/20' },
  { lines: ['modded-nanogpt'], note: '10/20 – 11/1' },
]

/** Four pictures need a little more room than the margin of the slides leaves */
const MARGIN = 50
const GAP = 20
</script>

<template>
  <PictureStrip :cells="cells" :focus="focus" :done="done" :current="current" :margin="MARGIN" :gap="GAP" captions>
    <template v-for="(_, name) in $slots" :key="name" #[name]>
      <slot :name="name" />
    </template>
    <template #picture="{ part }">
      <PeriodSharePicture v-if="part === 1" />
      <LabStory v-else-if="part === 2" :story="GPT2_STORY" :told="GPT2_STORY.moments.length" />
      <LabStory v-else-if="part === 3" :story="LLAMA_STORY" :told="LLAMA_STORY.moments.length" />
      <MidtermPicture v-else result />
    </template>
  </PictureStrip>
</template>
