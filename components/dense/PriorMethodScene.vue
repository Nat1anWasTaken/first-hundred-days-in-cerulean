<script setup lang="ts">
import type { SceneRange } from '../../composables/useScene'
import { useScene } from '../../composables/useScene'
import type { LanguageId } from '../../data/languages'
import { ENGLISH_ONLY, LANGUAGES } from '../../data/languages'
import SceneStage from '../stage/SceneStage.vue'
import TiedModelDiagram from './TiedModelDiagram.vue'

/**
 * How Artetxe et al. (ACL 2020) test a Transformer on a language it never read:
 * the task is learned in English, then only the embedding is exchanged, one
 * language at a time. German stands for the ten languages of the test. The model is
 * at the same place as in `CoreIdeaScene`, the slide before.
 */
const STEPS = ['english', 'swapped'] as const
const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const MODEL = { x: 80, y: 166, width: 820, height: 226 }
/** Some of the tables that can take the place of the English one */
const SWAPPED: LanguageId = 'de'
const TABLES: LanguageId[] = ['es', 'de', 'ru', 'zh']
const CHIP = { x: 178, y: 408, width: 30, height: 34, step: 36 }
</script>

<template>
  <SceneStage>
    <TiedModelDiagram
      v-if="!scene.since('swapped')"
      v-bind="MODEL"
      input="book"
      input-language="en"
      :table-languages="ENGLISH_ONLY"
      :trained-on="ENGLISH_ONLY"
      table-note="英文向量"
      body-tag="只用英文訓練"
      body-note="BERT"
      :tasks="['英文任務']"
    />
    <TiedModelDiagram
      v-else
      v-bind="MODEL"
      input="Buch"
      :input-language="SWAPPED"
      :table-languages="[SWAPPED]"
      :trained-on="ENGLISH_ONLY"
      table-note="和英文對齊的向量"
      body-tag="維持不動，只讀過英文"
      body-note="BERT"
      :tasks="['德文任務']"
      body-frozen
    />
    <g v-if="scene.since('swapped')">
      <g v-for="(id, i) in TABLES" :key="id" :transform="`translate(${CHIP.x + i * CHIP.step} ${CHIP.y})`" :opacity="id === SWAPPED ? 1 : 0.45">
        <rect :width="CHIP.width" :height="CHIP.height" rx="3" :style="{ fill: LANGUAGES[id].color }" />
        <text class="chip" :class="{ dark: id === 'es' }" :x="CHIP.width / 2" :y="CHIP.height / 2" dominant-baseline="central">{{ LANGUAGES[id].short }}</text>
      </g>
      <text class="t-label muted" :x="CHIP.x + TABLES.length * CHIP.step + 2" :y="CHIP.y + 22">…　每種語言各一張，一次換一張</text>
    </g>
    <text class="t-heading middle" x="490" y="492">{{ scene.since('swapped') ? '只換 Embedding，還會做其他語言的任務嗎？' : '先用英文訓練，學會做英文任務' }}</text>
  </SceneStage>
</template>

<style scoped>
.chip { fill: white; font-family: var(--deck-font-sans); font-size: 15px; font-weight: 600; text-anchor: middle; }
.chip.dark { fill: var(--google-ink); }
</style>
