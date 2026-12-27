<script setup lang="ts">
import type { ModelId } from '../../data/models'
import { computed } from 'vue'
import { MODELS } from '../../data/models'
import ModelGlyph from './ModelGlyph.vue'

/** Model sign plus name; origin = left edge at half height (a chart row's origin) */
const props = defineProps<{
  model: ModelId
  /** Override the names from data/models.ts */
  name?: string
  note?: string
  /** Only the embedding, before a Transformer has been attached */
  embeddingOnly?: boolean
}>()

const info = computed(() => MODELS[props.model])
const noteText = computed(() => props.note ?? info.value.note)
</script>

<template>
  <g>
    <ModelGlyph :embedding="info.embedding" :languages="info.languages" :pinned="info.pinned" :show-transformer="!embeddingOnly" />
    <g :style="{ opacity: embeddingOnly ? 0 : 1, transition: 'opacity var(--motion-fade) ease' }">
      <text class="t-label" x="120" :y="noteText ? -3 : 6">{{ name ?? info.name }}</text>
      <text v-if="noteText" class="t-note muted" x="120" y="17">{{ noteText }}</text>
    </g>
  </g>
</template>
