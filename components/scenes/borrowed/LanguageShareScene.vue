<script setup lang="ts">
import type { Condition } from '../shared/TwoModelChart.vue'
import { useScene } from '../../../composables/useScene'
import { RAIN_BAND } from '../../../data/probability'
import Fade from '../../stage/Fade.vue'
import { MARGIN, STAGE } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import RainProbability from '../shared/RainProbability.vue'
import RainSentence from '../shared/RainSentence.vue'
import TwoModelChart from '../shared/TwoModelChart.vue'
import { CENTERED_BAND, CHINESE_CENTER } from './centeredBand'

/** Does the model also give more probability to Chinese after centering? */
const STEPS = [
  'both-models', // prelude: last picture of CenteringScene
  'own-model',
  'rain-in-chinese',
  'share-of-chinese',
  'share-after-centering',
  'own-model-again',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const conditions = scene.keyframes<Condition[]>({
  'both-models': ['original', 'shuffle', 'centered'],
  'own-model': ['original', 'centered'],
})

const BAND_WIDTH = STAGE.width - 2 * MARGIN
/** Above the left end of the band */
const STATE_Y = 240
/** Below the question, centred on the Chinese candidates */
const RESULT = { x: MARGIN + BAND_WIDTH * CHINESE_CENTER, y: 446 }
</script>

<template>
  <SceneStage>
    <RainSentence answer />
    <TwoModelChart
      :show="!scene.within('rain-in-chinese', 'share-after-centering')"
      :conditions="conditions"
      :dimmed="['shuffle']"
      :gap="scene.at('both-models') ? 'centered' : null"
      :show-qwen="scene.at('both-models')"
    />

    <RainProbability
      :show="scene.within('rain-in-chinese', 'share-after-centering')"
      :within-chinese="!scene.since('share-of-chinese')"
      :band="scene.since('share-after-centering') ? CENTERED_BAND : RAIN_BAND"
    />
    <Fade :show="scene.at('share-of-chinese')">
      <text class="t-label" :x="MARGIN" :y="STATE_Y">置中前</text>
    </Fade>
    <Fade :show="scene.at('share-after-centering')">
      <text class="t-label" :x="MARGIN" :y="STATE_Y">置中後</text>
      <text class="t-body middle" :x="RESULT.x" :y="RESULT.y">選語言的誤差稍高</text>
    </Fade>
    <StageNote :show="scene.within('rain-in-chinese', 'share-after-centering')" />
  </SceneStage>
</template>
