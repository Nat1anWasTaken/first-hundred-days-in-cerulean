<script setup lang="ts">
import { useScene } from '../../../composables/useScene'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import { MARGIN } from '../../stage/layout'
import BrokenAlignmentPicture from '../shared/BrokenAlignmentPicture.vue'
import FrenchLookup from './FrenchLookup.vue'
import LookupDemo from './LookupDemo.vue'
import LookupRates from './LookupRates.vue'
import { HEADER_Y, LOOKUP_METRIC } from './layout'
import { TABLE_ONLY } from './tableOnly'

/** How a word is looked up in the table, then how often that works */
const STEPS = [
  'table-only', // prelude: last picture of BrokenAlignmentScene
  'candidates',
  'compare-directions',
  'first-hit',
  'dictionary',
  'french-new-id',
  'french-original',
  'rates-before',
  'chinese-after',
  'french-before',
  'french-after',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)
</script>

<template>
  <SceneStage>
    <Fade :show="scene.at('table-only')">
      <BrokenAlignmentPicture v-bind="TABLE_ONLY" :masked="false" :pinned="false" trained />
    </Fade>
    <Fade :show="scene.within('candidates', 'french-original')" :delay="300">
      <text :x="MARGIN" :y="HEADER_Y">
        <tspan class="t-heading">{{ LOOKUP_METRIC }}</tspan>
        <tspan class="t-label muted" dx="10">Bilingual Lexicon Induction</tspan>
      </text>
    </Fade>
    <LookupDemo
      :show="scene.within('candidates', 'dictionary')"
      :compared="scene.since('compare-directions')"
      :show-first="scene.since('first-hit')"
      :show-dictionary="scene.since('dictionary')"
    />
    <FrenchLookup :show="scene.within('french-new-id', 'french-original')" :found="scene.since('french-original')" />
    <LookupRates
      :show="scene.since('rates-before')"
      :trained="scene.since('chinese-after')"
      :emphasize-french="scene.since('french-before')"
      :french-lost="scene.since('french-after')"
    />
    <StageNote :show="scene.within('table-only', 'dictionary')" />
  </SceneStage>
</template>
