<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { SKY_STOPS } from '../../../data/starfield'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import ContinuationChart from './ContinuationChart.vue'
import { LAST_RESULT } from './continuationRows'
import MethodNote from './MethodNote.vue'
import { settle } from './skyCamera'
import StarField from './StarField.vue'

/** The last chart fades out completely, then the camera pulls back over the sky */
const STEPS = [
  'last-result', // prelude: end of ContinuationScene
  'two-fields',
  'six-fields',
  'seventeen-fields',
  'panorama',
] as const
const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** One part per camera move, because each has its own duration */
const pullBack = (step: typeof STEPS[number], stop: number) =>
  scene.tween({ 'last-result': 0, [step]: 1 }, { duration: SKY_STOPS[stop].duration, ease: settle })
const moves = [pullBack('six-fields', 1), pullBack('seventeen-fields', 2), pullBack('panorama', 3)]
const progress = computed(() => moves.reduce((sum, move) => sum + move.value, 0))
</script>

<template>
  <SceneStage>
    <Fade :show="!scene.since('two-fields')" :duration="DURATION.base">
      <ContinuationChart v-bind="LAST_RESULT" />
      <MethodNote />
    </Fade>
    <template #html>
      <!-- Night falls on the empty page first, then the stars come out -->
      <Fade as="div" class="night" :show="scene.since('two-fields')" :delay="700" :duration="1000">
        <Fade as="div" :show="scene.since('two-fields')" :delay="1400" :duration="1600">
          <StarField :progress="progress" />
        </Fade>
      </Fade>
    </template>
  </SceneStage>
</template>

<style scoped>
.night {
  position: absolute;
  inset: 0;
  background: #050b1e;
}
</style>
