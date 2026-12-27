<script setup lang="ts">
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { FIGURE } from '../../geometry/modelFigure'
import Fade from '../../stage/Fade.vue'
import { CENTER } from '../../stage/layout'
import { BLOCK, BOX, EMBEDDINGS, ROW } from '../shared/gpt2Architecture'
import Gpt2Architecture from '../shared/Gpt2Architecture.vue'

/**
 * GPT-2 as drawn in September. When it collapses, the repeated block becomes the
 * Transformer of `ModelFigure` and the token embedding becomes its table.
 */
const props = defineProps<{ show: boolean, collapsed: boolean }>()

/** Moves the drawing with its side labels to the middle of the stage */
const SHIFT = CENTER.x - 668

const { token } = EMBEDDINGS
const BLOCK_START = { ...BLOCK, x: BLOCK.x + SHIFT }
const TOKEN_START = {
  x: token.x - token.width / 2 + SHIFT,
  y: ROW.embedding - BOX.height / 2,
  width: token.width,
  height: BOX.height,
}
const { transformer } = FIGURE
const { x, y, width, height } = FIGURE.table

const block = useTween(() => props.collapsed ? transformer : BLOCK_START, { duration: DURATION.move })
const table = useTween(() => props.collapsed ? { x, y, width, height } : TOKEN_START, { duration: DURATION.move })
</script>

<template>
  <Fade :show="show">
    <!-- Hidden behind the drawing until it fades -->
    <rect v-bind="block" rx="10" fill="var(--stage-faint)" stroke="var(--google-gray)" stroke-width="2" :stroke-opacity="collapsed ? 1 : 0" />
    <rect v-bind="table" rx="4" fill="white" stroke="var(--google-gray)" stroke-width="1.5" />
    <Fade :show="!collapsed">
      <g :transform="`translate(${SHIFT} 0)`">
        <Gpt2Architecture />
      </g>
    </Fade>
  </Fade>
</template>
