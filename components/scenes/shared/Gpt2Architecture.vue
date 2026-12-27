<script setup lang="ts">
import { useId } from 'vue'
import { ATTENTION_BOX, BLOCK, BOX, COLUMN, EMBEDDINGS, RESIDUAL_X, RESIDUALS, ROW, TIE_X } from './gpt2Architecture'

/** GPT-2 Small: LayerNorm before each sublayer, residual connections around both. */
withDefaults(defineProps<{
  /** Highlight Self-Attention */
  lit?: boolean
  /** Fades the name inside the Self-Attention box while the scene zooms into it */
  attentionLabel?: number
}>(), { attentionLabel: 1 })

/** Several slides hold this drawing at once, so the arrow tip needs its own id */
const arrowId = useId()
const arrowTip = `url(#${arrowId})`

const ADD_RADIUS = 8
const TIP = 2

const boxes = [
  { label: 'Softmax', y: ROW.softmax },
  { label: 'Linear', y: ROW.linear },
  { label: 'LayerNorm', y: ROW.finalNorm },
  { label: 'MLP', y: ROW.mlp },
  { label: 'LayerNorm', y: ROW.normMlp },
  { label: 'LayerNorm', y: ROW.normAttention },
]
const embeddings = [
  { label: 'Token Embedding', input: 'Token', ...EMBEDDINGS.token },
  { label: 'Position Embedding', input: 'Position', ...EMBEDDINGS.position },
]
const adds = [ROW.addPosition, ROW.addAttention, ROW.addMlp]

const half = BOX.height / 2
/** Arrows along the column, from the top of one part to the bottom of the next */
const arrows = [
  [ROW.addPosition - ADD_RADIUS, ROW.normAttention + half],
  [ROW.normAttention - half, ROW.attention + half],
  [ROW.attention - half, ROW.addAttention + ADD_RADIUS],
  [ROW.addAttention - ADD_RADIUS, ROW.normMlp + half],
  [ROW.normMlp - half, ROW.mlp + half],
  [ROW.mlp - half, ROW.addMlp + ADD_RADIUS],
  [ROW.addMlp - ADD_RADIUS, ROW.finalNorm + half],
  [ROW.finalNorm - half, ROW.linear + half],
  [ROW.linear - half, ROW.softmax + half],
]

const residualPath = (from: number, to: number) =>
  `M ${COLUMN} ${from} H ${RESIDUAL_X} V ${to} H ${COLUMN + ADD_RADIUS + TIP}`
/** From an embedding up and sideways into the sum */
const embeddingPath = (x: number) =>
  `M ${x} ${ROW.embedding - half} V ${ROW.addPosition} H ${COLUMN + Math.sign(x - COLUMN) * (ADD_RADIUS + TIP)}`
const tiePath = `M ${EMBEDDINGS.token.x - EMBEDDINGS.token.width / 2} ${ROW.embedding} H ${TIE_X} V ${ROW.linear} H ${COLUMN - BOX.width / 2}`
</script>

<template>
  <g class="architecture">
    <defs>
      <marker :id="arrowId" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0 L6 3 L0 6 Z" fill="var(--google-gray)" />
      </marker>
    </defs>

    <rect v-bind="BLOCK" rx="8" fill="var(--stage-faint)" />
    <text class="t-heading" :x="BLOCK.x + BLOCK.width + 16" :y="BLOCK.y + BLOCK.height / 2 + 2">× 12</text>

    <path class="wire" :d="tiePath" stroke-dasharray="4 4" />
    <text class="t-note muted end" :x="TIE_X - 10" :y="(ROW.linear + ROW.embedding) / 2">共用權重</text>

    <path
      v-for="[from, to] in arrows" :key="from"
      class="wire" :d="`M ${COLUMN} ${from} V ${to + TIP}`" :marker-end="arrowTip"
    />
    <path
      v-for="{ from, to } in RESIDUALS" :key="from"
      class="wire" :d="residualPath(from, to)" :marker-end="arrowTip"
    />

    <g v-for="embedding in embeddings" :key="embedding.label">
      <path class="wire" :d="embeddingPath(embedding.x)" :marker-end="arrowTip" />
      <path class="wire" :d="`M ${embedding.x} ${ROW.ids - 13} V ${ROW.embedding + half + TIP}`" :marker-end="arrowTip" />
      <rect class="part" :x="embedding.x - embedding.width / 2" :y="ROW.embedding - half" :width="embedding.width" :height="BOX.height" rx="4" />
      <text class="t-label middle" :x="embedding.x" :y="ROW.embedding + 6">{{ embedding.label }}</text>
      <text class="t-note muted middle" :x="embedding.x" :y="ROW.ids + 2">{{ embedding.input }}</text>
    </g>

    <g v-for="y in adds" :key="y">
      <circle class="part" :cx="COLUMN" :cy="y" :r="ADD_RADIUS" />
      <path class="plus" :d="`M ${COLUMN - 4} ${y} h 8 M ${COLUMN} ${y - 4} v 8`" />
    </g>

    <g v-for="box in boxes" :key="box.y">
      <rect class="part" :x="COLUMN - BOX.width / 2" :y="box.y - half" :width="BOX.width" :height="BOX.height" rx="4" />
      <text class="t-label middle" :x="COLUMN" :y="box.y + 6">{{ box.label }}</text>
    </g>

    <rect
      class="part attention" :class="{ lit }"
      :x="ATTENTION_BOX.x - BOX.width / 2" :y="ATTENTION_BOX.y - half" :width="BOX.width" :height="BOX.height" rx="4"
    />
    <text
      class="t-label middle attention-label" :class="{ lit }"
      :x="ATTENTION_BOX.x" :y="ATTENTION_BOX.y + 6" :opacity="attentionLabel"
    >Masked Self-Attention</text>
  </g>
</template>

<style scoped>
.wire {
  fill: none;
  stroke: var(--google-gray);
  stroke-width: 1.5;
}

.part {
  fill: white;
  stroke: var(--google-gray);
  stroke-width: 1.5;
}

.plus {
  stroke: var(--google-ink);
  stroke-width: 1.5;
}

.attention {
  transition: fill var(--motion-fade) ease, stroke var(--motion-fade) ease;
}

.attention.lit {
  fill: var(--model-gpt2);
  stroke: var(--model-gpt2);
}

.architecture .attention-label {
  transition: fill var(--motion-fade) ease;
}

.architecture .attention-label.lit {
  fill: white;
}
</style>
