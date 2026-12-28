<script setup lang="ts">
import type { LanguageId } from '../../data/languages'
import { ENGLISH_ONLY, FOUR_LANGUAGES } from '../../data/languages'
import TiedModelDiagram from './TiedModelDiagram.vue'

/**
 * The comparison in the earlier paper: a BERT trained in English that is handed
 * aligned, frozen Chinese vectors, against a BERT trained on all languages
 * together (15 in the paper, five drawn).
 */
defineProps<{ side: 'monolingual' | 'multilingual' }>()

const ALL: LanguageId[] = [...FOUR_LANGUAGES, 'zh']
const TASKS = ['文件分類', '問答']
</script>

<template>
  <TiedModelDiagram
    v-if="side === 'monolingual'"
    :table-languages="['zh']"
    :trained-on="ENGLISH_ONLY"
    table-note="對齊後凍結"
    body-tag="單語 Transformer"
    body-note="BERT，只讀英文"
    :tasks="TASKS"
    frozen
  />
  <TiedModelDiagram
    v-else
    :table-languages="ALL"
    :trained-on="ALL"
    table-note="一起訓練"
    body-tag="多語 Transformer"
    body-note="BERT，15 種語言一起讀"
    :tasks="TASKS"
  />
</template>
