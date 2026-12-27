<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import { useScene } from '../../../composables/useScene'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import PriorWorkPicture from './PriorWorkPicture.vue'
import TokenCountPicture, { TOKEN_COUNT_STEPS } from './TokenCountPicture.vue'

/** The training data grows out of the model figure, then its token IDs are counted */
const props = defineProps<SceneRange>()
const scene = useScene(TOKEN_COUNT_STEPS, props)
</script>

<template>
  <SceneStage>
    <Fade :show="scene.at('both-ends')">
      <PriorWorkPicture step="both-ends" />
    </Fade>
    <TokenCountPicture :step="scene.step.value" />
  </SceneStage>
</template>
