<script setup lang="ts">
import type { Segment } from '../../geometry/ProbabilityBand.vue'
import { computed } from 'vue'
import { CHINESE_SEGMENTS, RAIN_BAND } from '../../../data/probability'
import BandQuestion from '../../geometry/BandQuestion.vue'
import ProbabilityBand from '../../geometry/ProbabilityBand.vue'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'

/** The probability of 「雨」 in two parts: all Chinese candidates, then 「雨」 among them */
const props = withDefaults(defineProps<{
  show?: boolean
  withinChinese?: boolean
  /** Other shares for the same candidates, e.g. after centering */
  band?: Segment[]
}>(), { band: () => RAIN_BAND })

const BAND = { x: MARGIN, y: 262, height: 72 }
const RAIN = 'zh-雨'

const segments = computed<Segment[]>(() => props.band.map((s) => {
  const dim = props.withinChinese ? s.id !== RAIN : !CHINESE_SEGMENTS.includes(s.id)
  return { ...s, dim, darkText: s.darkText || dim }
}))
</script>

<template>
  <Fade :show="show">
    <ProbabilityBand v-bind="BAND" :segments="segments" :zoom="withinChinese ? CHINESE_SEGMENTS : []">
      <template #default="{ visible }">
        <Fade :show="!withinChinese">
          <BandQuestion :visible="visible" :ids="CHINESE_SEGMENTS" :band-height="BAND.height" centered>有多少機率分給中文？</BandQuestion>
        </Fade>
        <Fade :show="withinChinese" :delay="700">
          <BandQuestion :visible="visible" :ids="[RAIN]" :band-height="BAND.height">在中文裡，「雨」占多少？</BandQuestion>
        </Fade>
      </template>
    </ProbabilityBand>
  </Fade>
</template>
