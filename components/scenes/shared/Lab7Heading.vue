<script setup lang="ts">
import Fade from '../../stage/Fade.vue'
import { LAB7_HEADING } from './lab7Heading'

/** Last picture of the recap and first picture of the November note */
withDefaults(defineProps<{ show?: boolean }>(), { show: true })
</script>

<template>
  <Fade :show="show">
    <text class="t-title" :x="LAB7_HEADING.x" :y="LAB7_HEADING.titleY">{{ LAB7_HEADING.title }}</text>
    <text class="t-body muted" :x="LAB7_HEADING.x" :y="LAB7_HEADING.noteY">{{ LAB7_HEADING.note }}</text>
  </Fade>
</template>
