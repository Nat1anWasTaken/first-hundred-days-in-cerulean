<script setup lang="ts">
import { ENGLISH_ONLY, FOUR_LANGUAGES } from '../../data/languages'
import ArrowPair from './ArrowPair.vue'
import EmbeddingTable from './EmbeddingTable.vue'
import { FILM_PICTURES } from './filmstrip'
import LanguageBand from './LanguageBand.vue'
import PairingDiagram from './PairingDiagram.vue'
import PinMark from './PinMark.vue'
import PointClouds from './PointClouds.vue'

/** Closing picture of part 1–4, at full stage size */
defineProps<{ part: 1 | 2 | 3 | 4 }>()

const { pairing, arrows, bands, centering } = FILM_PICTURES
</script>

<template>
  <PairingDiagram v-if="part === 1" v-bind="pairing" pairing="shuffle" />
  <ArrowPair v-else-if="part === 2" v-bind="arrows" show-angle />
  <g v-else-if="part === 3">
    <path
      :d="`M${bands.tableX + bands.tableSize} 276C${bands.x - 50} 276 ${bands.x - 60} ${bands.fourY + bands.height / 2} ${bands.x - 12} ${bands.fourY + bands.height / 2}
           M${bands.tableX + bands.tableSize} 276C${bands.x - 50} 276 ${bands.x - 60} ${bands.englishY + bands.height / 2} ${bands.x - 12} ${bands.englishY + bands.height / 2}`"
      fill="none"
      stroke="var(--google-gray)"
      stroke-width="4"
    />
    <EmbeddingTable :x="bands.tableX" :y="bands.tableY" :width="bands.tableSize" :height="bands.tableSize" :rows="8" :columns="8" color="var(--lang-zh)" />
    <PinMark :x="bands.tableX" :y="bands.tableY" :size="48" />
    <LanguageBand :x="bands.x" :y="bands.fourY" :width="bands.width" :height="bands.height" :languages="FOUR_LANGUAGES" />
    <LanguageBand :x="bands.x" :y="bands.englishY" :width="bands.width" :height="bands.height" :languages="ENGLISH_ONLY" />
  </g>
  <PointClouds v-else v-bind="centering" :shift="1" show-distance />
</template>
