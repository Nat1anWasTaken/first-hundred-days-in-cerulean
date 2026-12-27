<script setup lang="ts">
import { DURATION } from '../../composables/motion'
import { computed } from 'vue'

/**
 * Shows, hides or dims its content. Used for everything that appears or
 * disappears; things that travel or change size use `useTween` instead.
 */
const props = withDefaults(defineProps<{
  show?: boolean
  /** Keep the content readable but in the background */
  dim?: boolean
  /** Opacity when dimmed */
  dimTo?: number
  /** Milliseconds, only applied when stepping forwards */
  delay?: number
  duration?: number
  /** Offset it moves in from */
  dx?: number
  dy?: number
  as?: string
}>(), {
  show: true,
  dimTo: 0.2,
  delay: 0,
  duration: DURATION.fade,
  dx: 0,
  dy: 0,
  as: 'g',
})

const style = computed(() => ({
  opacity: props.show ? (props.dim ? props.dimTo : 1) : 0,
  transform: props.show || (!props.dx && !props.dy) ? 'none' : `translate(${props.dx}px, ${props.dy}px)`,
  transition: `opacity ${props.duration}ms ease, transform ${props.duration}ms var(--motion-ease)`,
  transitionDelay: `calc(var(--forward, 1) * ${props.show ? props.delay : 0}ms)`,
  pointerEvents: props.show ? undefined : 'none' as const,
}))
</script>

<template>
  <component :is="as" :style="style" :aria-hidden="show ? undefined : true">
    <slot />
  </component>
</template>
