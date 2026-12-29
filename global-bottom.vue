<script setup lang="ts">
import { useSlideChange } from './composables/useSlideChange'

// Once per slide show, in the audience's window and in the presenter's
useSlideChange()
</script>

<template>
  <!-- Draws nothing: it only plays the slide changes -->
  <span hidden />
</template>
