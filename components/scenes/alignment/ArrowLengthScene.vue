<script setup lang="ts">
import { useScene } from '../../../composables/useScene'
import { CHART } from '../../charts/layout'
import ArrowPair from '../../geometry/ArrowPair.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import PairingChart from '../shared/PairingChart.vue'
import RainSentence from '../shared/RainSentence.vue'
import { ARROWS, LENGTH } from './arrows'
import VectorGroups from './VectorGroups.vue'

/** A dictionary lookup only sees directions; the Transformer also gets the lengths */
const STEPS = [
  'pairing-chart', // prelude: last picture of the previous part
  'same-length',
  'longer-book',
  'unit-circle',
  'real-lengths',
  'scale-of-groups',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** The arrows come out of the third chart row */
const THIRD_ROW = { x: CHART.x + 200, y: CHART.y + 2 * CHART.rowGap, scale: 0.2 }

const placement = scene.keyframes({ 'pairing-chart': THIRD_ROW, 'same-length': ARROWS })
const bookLength = scene.keyframes({
  'pairing-chart': LENGTH.shu,
  'longer-book': LENGTH.book,
  'unit-circle': LENGTH.unit,
  'real-lengths': LENGTH.book,
})
const shuLength = scene.keyframes({
  'pairing-chart': LENGTH.shu,
  'unit-circle': LENGTH.unit,
  'real-lengths': LENGTH.shu,
})
</script>

<template>
  <SceneStage>
    <RainSentence answer :show="scene.at('pairing-chart')" />
    <PairingChart
      :show="scene.at('pairing-chart')"
      :models="['frozen', 'unmasked', 'masked']"
      :shuffled="['frozen', 'unmasked', 'masked']"
      :dimmed="['unmasked']"
    />
    <Fade :show="scene.within('same-length', 'real-lengths')">
      <ArrowPair
        v-bind="placement"
        :book-length="bookLength"
        :shu-length="shuLength"
        :circle="scene.at('unit-circle') ? LENGTH.unit : 0"
        show-angle
      />
    </Fade>
    <VectorGroups :show="scene.at('scale-of-groups')" />
    <StageNote :show="!scene.at('pairing-chart')">{{ scene.at('scale-of-groups') ? '箭頭為示意' : '示意' }}</StageNote>
  </SceneStage>
</template>
