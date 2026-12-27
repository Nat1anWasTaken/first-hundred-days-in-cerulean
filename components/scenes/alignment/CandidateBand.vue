<script setup lang="ts">
import type { Segment } from '../../geometry/ProbabilityBand.vue'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { FAKE_FRENCH_BAND, FAKE_FRENCH_SEGMENTS } from '../../../data/probability'
import BandQuestion from '../../geometry/BandQuestion.vue'
import ProbabilityBand from '../../geometry/ProbabilityBand.vue'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'

/**
 * All candidates for the next token. `strip` lies flat above the chart; `open` is
 * the two-level view known from 「雨」, Fake-French as a whole, then inside it;
 * `raised` makes room for the chart of differences below.
 */
const props = defineProps<{
  show?: boolean
  size: 'strip' | 'open' | 'raised'
  dim?: boolean
  withinFakeFrench?: boolean
  marked?: 'language' | 'candidate'
}>()

const SIZE = { strip: { y: 34, height: 36 }, open: { y: 230, height: 72 }, raised: { y: 72, height: 64 } }
const CORRECT = 'ff-heures'
const QUESTION = { gap: 44, color: 'var(--lang-fake-fr)' }

const box = useTween(() => SIZE[props.size], { duration: DURATION.move })

const segments = computed<Segment[]>(() => FAKE_FRENCH_BAND.map((segment) => {
  const dim = props.marked === 'candidate'
    ? segment.id !== CORRECT
    : props.marked === 'language' && !FAKE_FRENCH_SEGMENTS.includes(segment.id)
  return { ...segment, dim, darkText: segment.darkText || dim }
}))
</script>

<template>
  <Fade :show="show" :dim="dim">
    <ProbabilityBand :x="MARGIN" v-bind="box" :segments="segments" :zoom="withinFakeFrench ? FAKE_FRENCH_SEGMENTS : []">
      <template #default="{ visible }">
        <Fade :show="marked === 'language'">
          <BandQuestion :visible="visible" :ids="FAKE_FRENCH_SEGMENTS" v-bind="QUESTION" :band-height="box.height" centered>有多少機率分給 Fake-French？</BandQuestion>
        </Fade>
        <Fade :show="marked === 'candidate'" :delay="700">
          <BandQuestion :visible="visible" :ids="[CORRECT]" v-bind="QUESTION" :band-height="box.height">在 Fake-French 裡，「heures」占多少？</BandQuestion>
        </Fade>
      </template>
    </ProbabilityBand>
  </Fade>
</template>
