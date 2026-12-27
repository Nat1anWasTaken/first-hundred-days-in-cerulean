<script setup lang="ts">
import { useScene } from '../../../composables/useScene'
import { CHART } from '../../charts/layout'
import ArrowPair from '../../geometry/ArrowPair.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import { MARGIN } from '../../stage/layout'
import PairingChart from '../shared/PairingChart.vue'
import RainSentence from '../shared/RainSentence.vue'
import { ARROWS, LENGTH } from './arrows'
import { LOOKUP_METRIC } from './layout'
import VectorGroups from './VectorGroups.vue'

/** BLI P@1 only looks at directions; the Transformer also gets the lengths */
const STEPS = [
  'pairing-chart', // prelude: last picture of the previous part
  'direction-only',
  'longer-book',
  'same-result',
  'length-counts',
  'scale-of-groups',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** The arrows come out of the third chart row */
const THIRD_ROW = { x: CHART.x + 200, y: CHART.y + 2 * CHART.rowGap, scale: 0.2 }

const placement = scene.keyframes({ 'pairing-chart': THIRD_ROW, 'direction-only': ARROWS })
const bookLength = scene.keyframes({
  'pairing-chart': LENGTH.shu,
  'longer-book': LENGTH.book,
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
    <Fade :show="scene.within('direction-only', 'same-result')" :delay="300">
      <text :x="MARGIN" y="62">
        <tspan class="t-heading">{{ LOOKUP_METRIC }}</tspan>
        <tspan class="t-body" dx="14">只看方向，不看長度</tspan>
      </text>
    </Fade>
    <Fade :show="scene.at('length-counts')" :delay="300">
      <text :x="MARGIN" y="62">
        <tspan class="t-heading">Transformer</tspan>
        <tspan class="t-body" dx="14">方向和長度都會讀進去</tspan>
      </text>
    </Fade>
    <Fade :show="scene.within('direction-only', 'length-counts')">
      <ArrowPair
        v-bind="placement"
        :book-length="bookLength"
        :shu-length="LENGTH.shu"
        show-angle
      />
    </Fade>
    <Fade :show="scene.at('same-result')">
      <text class="t-body" x="560" y="400">查詞結果不變：book → 書</text>
    </Fade>
    <VectorGroups :show="scene.at('scale-of-groups')" />
    <StageNote :show="!scene.at('pairing-chart')">{{ scene.at('scale-of-groups') ? '箭頭為示意' : '示意' }}</StageNote>
  </SceneStage>
</template>
