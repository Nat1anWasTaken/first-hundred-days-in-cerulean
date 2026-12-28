<script setup lang="ts">
import { computed } from 'vue'
import { ANSWER_ORDER, QUESTION_MAP } from '../../data/questionMap'
import MapIcon from './MapIcon.vue'

/**
 * The questions as a tree from left to right; every node shows what
 * its experiment changes. Without `current` the whole map is lit. With it, that
 * question, the one about to be told, is highlighted; the ones told before it
 * stay lit and the ones after it are dimmed.
 *
 * `answered` is for the summary: that many questions, in `ANSWER_ORDER`, show
 * their short answer instead of the picture, and the latest one is highlighted.
 */
const props = withDefaults(defineProps<{ current?: string, answered?: number }>(), { answered: 0 })

const NODE = { width: 158, picture: 84 }
const COLUMN = { x: 26, step: 192.5 }
const ROW = { y: 24, step: 129 }

const currentIndex = computed(() => {
  if (!props.current)
    return QUESTION_MAP.length
  const at = QUESTION_MAP.findIndex(node => node.id === props.current)
  if (at < 0)
    throw new Error(`Unknown question "${props.current}"`)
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
})).sort((a, b) => Number(a.lit) - Number(b.lit) || Number(a.current) - Number(b.current)))
</script>

<template>
  <div class="question-map">
    <svg viewBox="0 0 980 551.25" aria-hidden="true">
      <path v-for="link in links" :key="link.id" :d="link.d" :class="{ lit: link.lit, current: link.current }" />
    </svg>
    <div
      v-for="node in nodes"
      :key="node.id"
      class="node"
      :class="{ lit: node.lit, current: node.current, answered: node.answered }"
      :style="{ left: `${node.x}px`, top: `${node.y}px`, width: `${NODE.width}px` }"
    >
      <div class="picture" :style="{ height: `${NODE.picture}px` }">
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
}

path.current {
  stroke: var(--google-blue);
  stroke-width: 3;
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
}

.node.lit .picture {
  box-shadow: 0 0 0 1.5px var(--google-muted);
}

.node.current .picture {
  box-shadow: 0 0 0 4px var(--google-blue);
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
}

.node.lit .label {
  color: var(--google-ink);
}

.node.current .label {
  color: var(--google-blue-dark);
}
</style>
