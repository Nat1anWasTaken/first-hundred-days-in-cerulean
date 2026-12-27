<script setup lang="ts">
import type { FrenchToken } from '../../data/fakeFrench'
import { computed } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'
import { FRENCH_TOKENS } from '../../data/fakeFrench'
import { LANGUAGES } from '../../data/languages'
import { FRENCH_ROW, layoutTokens } from './frenchTokens'

/**
 * One French sentence as tokens. Upper row: original IDs. Lower row: the same
 * text with new IDs (Fake-French); shared tokens stay grey. Origin: top left of
 * the upper row, total size `FRENCH_WIDTH` × 128.
 */
const props = withDefaults(defineProps<{
  /** Another sentence than the standard one */
  tokens?: FrenchToken[]
  x?: number
  y?: number
  scale?: number
  upper?: boolean
  lower?: boolean
  /** Colour upper tokens whose ID also occurs in other languages */
  lit?: boolean
  dimUpper?: boolean
  /** Lines between the two IDs of one token: all, or only one token index */
  links?: boolean | number
}>(), { tokens: () => FRENCH_TOKENS, x: 0, y: 0, scale: 1, upper: true, lower: true, lit: false, dimUpper: false, links: false })

const layout = computed(() => layoutTokens(props.tokens))
const placement = useTween(() => [props.x, props.y, props.scale], { duration: DURATION.move })

const upperFill = (token: { shared?: boolean, alsoIn?: keyof typeof LANGUAGES }) =>
  props.lit && token.alsoIn ? LANGUAGES[token.alsoIn].color : 'var(--stage-faint)'
const isLinked = (i: number) => props.links === true || props.links === i
const fade = (opacity: number) => ({ opacity, transition: 'opacity var(--motion-fade) ease' })
</script>

<template>
  <g :transform="`translate(${placement[0]} ${placement[1]}) scale(${placement[2]})`">
    <g v-for="(token, i) in layout" :key="i" :transform="`translate(${token.left} 0)`" :style="{ fontSize: `${FRENCH_ROW.fontSize}px`, fontWeight: 500 }">
      <line
        :x1="token.width / 2"
        :x2="token.width / 2"
        :y1="FRENCH_ROW.height + 5"
        :y2="FRENCH_ROW.lowerY - 5"
        stroke="var(--google-gray)"
        stroke-width="2"
        :style="fade(isLinked(i) && lower && upper ? 1 : 0)"
      />
      <g :style="fade(upper ? (dimUpper ? 0.3 : 1) : 0)">
        <rect :width="token.width" :height="FRENCH_ROW.height" rx="6" :style="{ fill: upperFill(token), transition: 'fill var(--motion-fade) ease' }" />
        <text class="middle" :class="{ 'on-color': lit && !dimUpper && token.alsoIn && token.alsoIn !== 'es' }" :x="token.width / 2" :y="FRENCH_ROW.height / 2" dominant-baseline="central">{{ token.label }}</text>
      </g>
      <g :style="fade(lower ? 1 : 0)">
        <rect :y="FRENCH_ROW.lowerY" :width="token.width" :height="FRENCH_ROW.height" rx="6" :fill="token.shared ? 'var(--stage-faint)' : 'var(--lang-fake-fr)'" />
        <text class="middle" :class="{ 'on-color': !token.shared }" :x="token.width / 2" :y="FRENCH_ROW.lowerY + FRENCH_ROW.height / 2" dominant-baseline="central">{{ token.label }}</text>
      </g>
    </g>
  </g>
</template>
