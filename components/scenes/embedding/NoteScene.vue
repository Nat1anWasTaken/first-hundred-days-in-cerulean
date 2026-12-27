<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { DATA_CURATION_ENTRIES, SHOWER_IDEA } from '../../../data/note'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import Lab7Heading from '../shared/Lab7Heading.vue'
import NoteEntryText from './NoteEntryText.vue'
import QuestionPicture from './QuestionPicture.vue'

/** From the 11/20 lab note to the research question, 「書」 and book */
const STEPS = [
  'heading', // prelude: last picture of the recap
  'results', // the note unfolds
  'shower-idea', // same page, further down
  'question',
  'two-points',
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

/** Page offset that brings the idea into view */
const SCROLL = 300
const scrollY = scene.tween({ 'heading': 0, 'shower-idea': -SCROLL }, { duration: DURATION.slow })
</script>

<template>
  <SceneStage>
    <g :transform="`translate(0 ${scrollY})`">
      <Lab7Heading :show="!scene.since('question')" />
    </g>
    <QuestionPicture
      :text="scene.since('question')"
      :raised="scene.since('two-points')"
      :points="scene.since('two-points')"
    />

    <template #html>
      <div class="page" :style="{ transform: `translateY(${scrollY}px)` }">
        <Fade as="div" :show="scene.within('results', 'shower-idea')" :dim="scene.since('shower-idea')" :dim-to="0.3" :dy="-12" :duration="600">
          <NoteEntryText v-for="entry in DATA_CURATION_ENTRIES" :key="entry.text" :entry="entry" />
        </Fade>
        <Fade as="div" :show="scene.at('shower-idea')" :delay="400" :duration="600">
          <NoteEntryText :entry="SHOWER_IDEA" />
        </Fade>
      </div>
    </template>
  </SceneStage>
</template>

<style scoped>
.page {
  position: absolute;
  top: 148px;
  left: 64px;
  width: 800px;
}
</style>
