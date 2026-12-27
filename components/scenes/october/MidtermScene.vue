<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import SceneStage from '../../stage/SceneStage.vue'
import MidtermPicture from '../shared/MidtermPicture.vue'

const props = defineProps<SceneRange>()

const scene = useScene(['techniques', 'result'], props)
</script>

<template>
  <SceneStage>
    <MidtermPicture :result="scene.at('result')" />
  </SceneStage>
</template>
