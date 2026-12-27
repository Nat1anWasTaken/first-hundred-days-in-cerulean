<script setup lang="ts">
import { STAGE } from '../../stage/layout'
import Fade from '../../stage/Fade.vue'
import FrenchTokens from '../../geometry/FrenchTokens.vue'
import { FRENCH_LAYOUT, FRENCH_ROW, FRENCH_WIDTH } from '../../geometry/frenchTokens'

/** Looking up one Fake-French token: from its new ID to the original one above */
defineProps<{ show?: boolean, found?: boolean }>()

const LOOKED_UP = FRENCH_LAYOUT.findIndex(token => token.label === 'heures')
const token = FRENCH_LAYOUT[LOOKED_UP]

const SCALE = 1.1
const x = (STAGE.width - FRENCH_WIDTH * SCALE) / 2
const y = 200
/** Distance of the frame around the token */
const FRAME = 4
const frame = { x: token.left - FRAME, width: token.width + 2 * FRAME, height: FRENCH_ROW.height + 2 * FRAME, rx: 9 }
</script>

<template>
  <Fade :show="show">
    <FrenchTokens :x="x" :y="y" :scale="SCALE" :links="found ? LOOKED_UP : false" />
    <g :transform="`translate(${x} ${y}) scale(${SCALE})`" fill="none" stroke="var(--google-ink)" stroke-width="2.5">
      <text class="t-label muted" x="0" y="-20" stroke="none">原 token</text>
      <text class="t-label muted" x="0" :y="FRENCH_ROW.lowerY + FRENCH_ROW.height + 34" stroke="none">新 ID</text>
      <rect v-bind="frame" :y="FRENCH_ROW.lowerY - FRAME" />
      <Fade :show="found" :delay="350">
        <rect v-bind="frame" :y="-FRAME" />
      </Fade>
    </g>
  </Fade>
</template>
