<script setup lang="ts">
import type { Visibility } from './MeanShuffleScores.vue'
import { computed } from 'vue'
import PairingDiagram from '../../geometry/PairingDiagram.vue'
import Fade from '../../stage/Fade.vue'

/** 「書、雨、書」 under the chart, once per condition. New ones are copied out of the original. */
const props = withDefaults(defineProps<{
  original?: Visibility
  mean?: Visibility
  shuffle?: Visibility
  /** The labels in the third picture have been swapped */
  swapped?: boolean
}>(), { original: 'hidden', mean: 'hidden', shuffle: 'hidden' })

const X = { original: 423, mean: 610, shuffle: 797 }
const LAYOUT = { y: 462, scale: 0.52, nameY: 407 }

const pictures = computed(() => [
  { id: 'original', name: '原配對', state: props.original, x: X.original, pairing: 'original' as const },
  { id: 'mean', name: 'Mean', state: props.mean, x: X.mean, pairing: props.mean === 'hidden' ? 'original' as const : 'mean' as const },
  { id: 'shuffle', name: 'Shuffle', state: props.shuffle, x: X.shuffle, pairing: props.swapped ? 'shuffle' as const : 'original' as const },
].map(p => ({ ...p, show: p.state !== 'hidden', at: p.state === 'hidden' ? X.original : p.x })))
</script>

<template>
  <Fade v-for="picture in pictures" :key="picture.id" :show="picture.show" :dim="picture.state === 'dimmed'">
    <PairingDiagram :x="picture.at" :y="LAYOUT.y" :scale="LAYOUT.scale" :pairing="picture.pairing" />
    <!-- The name says what has been done, so Shuffle is named with the swap -->
    <Fade :show="picture.show && (picture.id !== 'shuffle' || swapped)" :delay="500">
      <text class="t-label muted middle" :x="picture.x" :y="LAYOUT.nameY">{{ picture.name }}</text>
    </Fade>
  </Fade>
</template>
