<script setup lang="ts">
import type { PairingModel } from '../shared/PairingChart.vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { FROZEN_MASK_NOTE } from '../../../data/models'
import ModelLabel from '../../geometry/ModelLabel.vue'
import Fade from '../../stage/Fade.vue'
import { ROW_ORDER, ROW_X, rowY } from './layout'

/** Names of the compared models at the rows of the charts */
const props = withDefaults(defineProps<{ 
  models: PairingModel[]
  show?: boolean
  /** The third model still carries the name of the second, whose copy it is */
  thirdIsCopy?: boolean
}>(), { show: true })

/** The third model waits on the second one, so it appears as a copy moving down */
const slots = useTween(() => ROW_ORDER.map((id, i) => props.models.includes(id) ? i : i - 1), { duration: DURATION.move })
</script>

<template>
  <Fade v-for="(id, i) in ROW_ORDER" :key="id" :show="show && models.includes(id)">
    <g :transform="`translate(${ROW_X} ${rowY(slots[i])})`">
      <ModelLabel :model="id === 'masked' && thirdIsCopy ? 'unmasked' : id" :note="id === 'frozen' ? FROZEN_MASK_NOTE : undefined" />
    </g>
  </Fade>
</template>
