<script setup lang="ts">
/**
 * The question behind the November work, in the presenter's words (the note
 * itself is in English). Shown when the idea appears and again at the end.
 */
withDefaults(defineProps<{
  /** Baseline of the first line; lines are centred */
  y?: number
  show?: boolean
  /** Colour 「用得上中文」 */
  emphasis?: boolean
}>(), { y: 262, show: true, emphasis: false })
</script>

<template>
  <g class="question" :style="{ opacity: show ? 1 : 0 }">
    <text class="middle" x="490" :y="y">如果整個模型裡面，只有 Embedding 學過中文，</text>
    <text class="middle" x="490" :y="y + 50">它還能不能<tspan :class="{ emphasis }">用得上中文</tspan>？</text>
  </g>
</template>

<style scoped>
.question {
  font-size: 32px;
  font-weight: 500;
  transition: opacity var(--motion-fade) ease;
}

tspan {
  transition: fill var(--motion-fade) ease;
}

.stage-root svg .emphasis {
  fill: var(--lang-zh-dark);
}
</style>
