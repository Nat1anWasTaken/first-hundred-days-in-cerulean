<script setup lang="ts">
import { chineseFull } from '../../../data/geometry'
import DifferenceChart from '../shared/DifferenceChart.vue'

/** What centering changes, in two parts and overall. Last picture of LanguageShareScene. */
withDefaults(defineProps<{
  show?: boolean
  showLanguage?: boolean
  showWithinLanguage?: boolean
  joined?: boolean
}>(), { showLanguage: true, showWithinLanguage: true, joined: true })

/** No band above the chart here, so it sits higher than in part 2 */
const RAISE = 64
</script>

<template>
  <g :transform="`translate(0 ${-RAISE})`">
    <DifferenceChart
      :show="show"
      title="置中後 − 置中前"
      :difference="chineseFull.difference"
      color="var(--lang-zh)"
      :show-language="showLanguage"
      :show-within-language="showWithinLanguage"
      :joined="joined"
    />
  </g>
</template>
