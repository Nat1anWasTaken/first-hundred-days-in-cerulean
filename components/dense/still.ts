import { useNav, useSlideContext } from '@slidev/client'
import { computed } from 'vue'

/**
 * True where a figure must show its state at once, without motion: exports,
 * the overview, the "next slide" preview, and slides that are not on screen.
 */
export function useStill() {
  const { $renderContext, $nav, $page } = useSlideContext()
  const { isPrintMode } = useNav()
  return computed(() => !['slide', 'presenter'].includes($renderContext.value)
    || isPrintMode.value
    || $nav.value.currentSlideNo !== $page.value)
}
