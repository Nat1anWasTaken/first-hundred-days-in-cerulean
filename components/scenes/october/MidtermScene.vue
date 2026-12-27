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
    <!-- Same text rendering as the recap, which zooms out from this picture -->
    <g text-rendering="geometricPrecision">
      <MidtermPicture :result="scene.at('result')" />
    </g>
  </SceneStage>
</template>
