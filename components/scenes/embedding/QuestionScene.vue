<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import SceneStage from '../../stage/SceneStage.vue'
import QuestionPicture from './QuestionPicture.vue'

/** The research question, then 「書」 and book */
const props = defineProps<SceneRange>()
const scene = useScene(['question', 'two-points'], props)
</script>

<template>
  <SceneStage>
    <QuestionPicture
      text
      :raised="scene.since('two-points')"
      :points="scene.since('two-points')"
    />
  </SceneStage>
</template>
