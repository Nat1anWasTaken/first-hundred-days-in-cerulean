<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'
import { arrival } from '../../composables/useSlideChange'
import { ANSWER_ORDER, QUESTION_MAP } from '../../data/questionMap'
import { useStill } from '../dense/still'
import MapIcon from './MapIcon.vue'

/**
 * The questions as a tree from left to right; every node shows what
 * its experiment changes. Without `current` the whole map is lit. With it, that
 * question, the one about to be told, is highlighted; the ones told before it
 * stay lit and the ones after it are dimmed.
 *
 * `answered` is for the summary: that many questions, in `ANSWER_ORDER`, show
 * their short answer instead of the picture, and the latest one is highlighted.
 *
 * When an experiment closes back into its card, the map first shows that card
 * highlighted; then the highlight moves along the links to `current`.
 */
const props = withDefaults(defineProps<{ current?: string, answered?: number }>(), { answered: 0 })

const NODE = { width: 158, picture: 84 }
const COLUMN = { x: 26, step: 192.5 }
const ROW = { y: 24, step: 129 }

const { $page } = useSlideContext()
const still = useStill()
const current = computed(() => !still.value && arrival.value?.no === $page.value ? arrival.value.door : props.current)

const currentIndex = computed(() => {
  if (!current.value)
    return QUESTION_MAP.length
  const at = QUESTION_MAP.findIndex(node => node.id === current.value)
  if (at < 0)
    throw new Error(`Unknown question "${current.value}"`)
  return at
})

const nodes = computed(() => QUESTION_MAP.map((node, i) => ({
  ...node,
  x: COLUMN.x + node.column * COLUMN.step,
  y: ROW.y + node.row * ROW.step,
  lit: i <= currentIndex.value,
  current: i === currentIndex.value || node.id === ANSWER_ORDER[props.answered - 1],
  answered: ANSWER_ORDER.slice(0, props.answered).includes(node.id),
})))

const links = computed(() => nodes.value.flatMap(node => node.from.map((id) => {
  const parent = nodes.value.find(other => other.id === id)!
  const x1 = parent.x + NODE.width
  const y1 = parent.y + NODE.picture / 2
  const y2 = node.y + NODE.picture / 2
  const middle = (x1 + node.x) / 2
  return {
    id: `${id}-${node.id}`,
    lit: node.lit,
    current: node.current,
    d: `M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${node.x} ${y2}`,
  }
})))
</script>

<template>
  <div class="question-map">
    <svg viewBox="0 0 980 551.25" aria-hidden="true">
      <path v-for="link in links" :key="link.id" :d="link.d" />
      <path v-for="link in links" :key="`lit-${link.id}`" :d="link.d" class="lit" :class="{ on: link.lit }" />
      <path v-for="link in links" :key="`current-${link.id}`" :d="link.d" class="current" :class="{ on: link.current }" pathLength="1" />
    </svg>
    <div
      v-for="node in nodes"
      :key="node.id"
      class="node"
      :class="{ lit: node.lit, current: node.current, answered: node.answered }"
      :style="{ left: `${node.x}px`, top: `${node.y}px`, width: `${NODE.width}px` }"
    >
      <div class="picture" :data-door="node.id" :style="{ height: `${NODE.picture}px` }">
        <MapIcon :id="node.id" />
        <div class="answer">
          <strong>{{ node.answer.short }}</strong>
          <span v-if="node.answer.note">{{ node.answer.note }}</span>
        </div>
      </div>
      <div class="label">
        {{ node.label }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.question-map {
  --map-fade: 450ms;
  --map-travel: 600ms;
}

.question-map,
.question-map > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

path {
  fill: none;
  stroke: var(--google-border);
  stroke-width: 1.5;
}

path.lit {
  stroke: var(--google-muted);
  opacity: 0;
  transition: opacity var(--map-fade) ease;
}

path.lit.on {
  opacity: 1;
}

/* Drawn from the question before to the current one; the old one just fades */
path.current {
  stroke: var(--google-blue);
  stroke-width: 3;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0;
  transition: opacity 300ms ease, stroke-dashoffset 0s 300ms;
}

path.current.on {
  stroke-dashoffset: 0;
  opacity: 1;
  transition: opacity 0s, stroke-dashoffset var(--map-travel) var(--motion-ease);
}

.node {
  position: absolute;
}

.picture {
  position: relative;
  overflow: hidden;
  border-radius: 5px;
  background: white;
  box-shadow: 0 0 0 1px var(--google-border);
  transition: box-shadow var(--map-fade) ease;
}

.node.lit .picture {
  box-shadow: 0 0 0 1.5px var(--google-muted);
}

.node.current .picture {
  box-shadow: 0 0 0 4px var(--google-blue);
  /* When the link arrives */
  transition-delay: calc(var(--map-travel) * 0.6);
}

.answer {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  background: var(--google-blue-soft);
  color: var(--google-ink);
  line-height: 1.3;
  opacity: 0;
  transition: opacity 450ms;
}

.node.answered .answer {
  opacity: 1;
}

.answer strong {
  font-size: 22px;
  font-weight: 700;
}

.answer span {
  font-size: 15px;
}

.picture > :not(.answer) {
  transition: opacity var(--map-fade) ease, filter var(--map-fade) ease;
}

.node:not(.lit) .picture > :not(.answer) {
  opacity: 0.25;
  filter: grayscale(1);
}

.label {
  margin-top: 6px;
  color: var(--google-gray);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  text-align: center;
  text-wrap: balance;
  transition: color var(--map-fade) ease;
}

.node.lit .label {
  color: var(--google-ink);
}

.node.current .label {
  color: var(--google-blue-dark);
}
</style>
