<script setup lang="ts">
import ArrowPair from '../../geometry/ArrowPair.vue'
import Fade from '../../stage/Fade.vue'
import { TRAINING_ARROWS } from './arrows'
import TrainingLine from './TrainingLine.vue'

/** 「書」 and book while the model is trained */
defineProps<{
  show?: boolean
  showLine?: boolean
  progress: number
  bookLength: number
  bookAngle: number
  shuLength: number
  /** Length after scaling up at inference, dashed */
  shuEnlarged?: number
  circle?: number
  /** Direction before the last change, dashed */
  previousAngle?: number
  previousLength?: number
}>()
</script>

<template>
  <Fade :show="show">
    <Fade :show="showLine"><TrainingLine :progress="progress" /></Fade>
    <ArrowPair
      v-bind="TRAINING_ARROWS"
      :book-length="bookLength"
      :book-angle="bookAngle"
      :shu-length="shuLength"
      :shu-enlarged="shuEnlarged"
      :circle="circle"
      :ghost-angle="previousAngle"
      :ghost-length="previousLength"
      :show-ghost="previousAngle !== undefined"
    />
  </Fade>
</template>
