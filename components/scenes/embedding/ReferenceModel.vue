<script setup lang="ts">
import ModelLabel from '../../geometry/ModelLabel.vue'
import Fade from '../../stage/Fade.vue'
import { REFERENCE_MODEL } from './layout'

/** The multilingual model the table was taken from */
withDefaults(defineProps<{ show?: boolean, delay?: number }>(), { show: true, delay: 0 })
</script>

<template>
  <Fade :show="show" :delay="delay">
    <g :transform="`translate(${REFERENCE_MODEL.x} ${REFERENCE_MODEL.y})`">
      <ModelLabel model="multilingual" />
    </g>
  </Fade>
</template>
