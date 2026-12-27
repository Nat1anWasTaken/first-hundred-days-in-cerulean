<script setup lang="ts">
import type { Pairing } from '../../geometry/PairingDiagram.vue'
import { computed } from 'vue'
import { FILM_PICTURES } from '../../geometry/filmstrip'
import PairingDiagram from '../../geometry/PairingDiagram.vue'
import Fade from '../../stage/Fade.vue'
import { LARGE_DIAGRAM, PAIR_ROWS, PAIRING_ROWS, ROW_NAME_X, SMALL_DIAGRAM } from './layout'

/**
 * The pairing diagrams next to the chart rows. Every diagram is one object that
 * keeps its identity while the arrangement changes.
 */
export type Arrangement = 'random-only' | 'two-models' | 'one-model' | 'shuffle-only'

const props = defineProps<{
  arrangement: Arrangement
  /** Both models read the mean vector for every character */
  pointsToMean: boolean
  /** Overlay a hypothetical other random batch on the original pairing */
  otherBatch: boolean
  showMean: boolean
  showShuffle: boolean
  /** The third diagram has exchanged its labels */
  swapped: boolean
  fakeFrench: boolean
}>()

const small = (y: number) => ({ ...SMALL_DIAGRAM, y })
const at = (...arrangements: Arrangement[]) => arrangements.includes(props.arrangement)

const FAKE_FRENCH = ['un', 'son', 'un']
const text = computed(() => props.fakeFrench
  ? { characters: FAKE_FRENCH, characterColor: 'var(--lang-fake-fr)' }
  : {})

const random = computed(() => ({
  placement: at('random-only') ? LARGE_DIAGRAM : small(PAIR_ROWS.random),
  pairing: (props.pointsToMean ? 'mean' : 'original') as Pairing,
  litRepeat: at('random-only'),
}))

interface Picture {
  id: 'original' | 'mean' | 'shuffle'
  name: string
  placement: { x: number, y: number, scale: number }
  pairing: Pairing
  ghosts?: boolean
  show: boolean
}
/** The three ways of pairing. Mean and Shuffle wait on the original and move out of it. */
const pictures = computed<Picture[]>(() => {
  const original = PAIRING_ROWS.original
  return [
    {
      id: 'original',
      name: 'Original',
      placement: small(original),
      pairing: (props.pointsToMean ? 'mean' : 'original') as Pairing,
      ghosts: props.otherBatch,
      show: at('two-models', 'one-model'),
    },
    {
      id: 'mean',
      name: 'Mean',
      placement: small(at('one-model', 'shuffle-only') ? PAIRING_ROWS.mean : original),
      pairing: 'mean',
      show: at('one-model') && props.showMean,
    },
    {
      id: 'shuffle',
      name: 'Shuffle',
      placement: at('shuffle-only') ? FILM_PICTURES.pairing : small(props.showShuffle ? PAIRING_ROWS.shuffle : original),
      pairing: (props.swapped ? 'shuffle' : 'original') as Pairing,
      show: props.showShuffle,
    },
  ]
})
</script>

<template>
  <g>
    <Fade :show="at('random-only', 'two-models')">
      <PairingDiagram v-bind="random.placement" :pairing="random.pairing" :lit-repeat="random.litRepeat" />
    </Fade>
    <g v-for="{ id, name, placement, pairing, ghosts, show } in pictures" :key="id">
      <!-- The first one joins after the large Random diagram has moved away -->
      <Fade :show="show" :delay="at('two-models') ? 600 : 0">
        <PairingDiagram v-bind="{ ...placement, ...(id === 'mean' ? {} : text) }" :pairing="pairing" :ghosts="ghosts" />
      </Fade>
      <Fade :show="show && at('one-model')" :delay="500">
        <text class="t-label" :x="ROW_NAME_X" :y="PAIRING_ROWS[id]" dominant-baseline="central">{{ name }}</text>
      </Fade>
    </g>
  </g>
</template>
