<script setup lang="ts">
import { computed } from 'vue'
import { english, FLORES_LABEL } from '../../../data/geometry'
import TranslationChart from '../../charts/TranslationChart.vue'
import PairingDiagram from '../../geometry/PairingDiagram.vue'
import Fade from '../../stage/Fade.vue'
import StageNote from '../../stage/StageNote.vue'

/** What a Chinese sentence is worth to the retrained model, with the original and the shuffled pairing */
const props = defineProps<{
  show: boolean
  shuffled: boolean
}>()

const SERIES = [
  { id: 'original', scores: english.frozen },
  { id: 'shuffle', scores: english.frozenShuffle },
]
const LABELS = { original: '原本的配對', shuffle: '打亂配對' } as const

const shown = computed(() => (props.shuffled ? ['original', 'shuffle'] : ['original'])
  .flatMap(id => [`${id}-unrelated`, `${id}-correct`]))
const rows = computed(() => [
  { id: 'original' },
  { id: 'shuffle', show: props.shuffled },
])
</script>

<template>
  <Fade :show="show" :delay="300">
    <TranslationChart :series="SERIES" :shown="shown" :rows="rows" :y="300" :row-gap="98" :axis-slots="2">
      <template #row="{ row }">
        <PairingDiagram :x="54" :scale="0.36" :pairing="row.id as 'original' | 'shuffle'" />
        <text class="t-label" x="124" dominant-baseline="central">{{ LABELS[row.id as keyof typeof LABELS] }}</text>
      </template>
    </TranslationChart>
    <StageNote side="left">{{ FLORES_LABEL }} · seed 42</StageNote>
  </Fade>
</template>
