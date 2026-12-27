<script setup lang="ts">
import { DURATION } from '../../composables/motion'
import { useSceneMotion } from '../../composables/useScene'
import { STAGE } from './layout'

/**
 * Root of every scene. The default slot is drawn in one SVG that covers the
 * slide; the `html` slot sits on top for text that needs normal line layout.
 */
const MOTION = { '--motion-fade': `${DURATION.fade}ms`, '--motion-move': `${DURATION.move}ms` }
const { animated, forward } = useSceneMotion()
</script>

<template>
  <div
    class="stage-root"
    :data-still="animated ? undefined : ''"
    :style="{ '--forward': forward ? 1 : 0, ...MOTION }"
  >
    <svg v-if="$slots.default" :viewBox="`0 0 ${STAGE.width} ${STAGE.height}`">
      <slot />
    </svg>
    <slot name="html" />
  </div>
</template>
