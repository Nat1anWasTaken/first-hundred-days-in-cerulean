<script setup lang="ts">
import type { PromptLayout, Source } from '../shared/PromptPair.vue'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import { FLORES_LABEL } from '../../../data/geometry'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import { SCAN_PACE, scanTimes } from '../shared/promptScan'
import PromptPair from '../shared/PromptPair.vue'
import RainReading from './RainReading.vue'

/** The test prompt: a given translation is scored, only the Chinese line above it changes */
const STEPS = [
  'predicts-english', // prelude: last picture of MaskEffectScene
  'demonstrations',
  'source',
  'translation-given',
  'scan',
  'swap-and-rescan',
  'two-conditions',
  'name-unrelated',
  'name-correct',
  'score-title',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const scanned = scene.beats('scan', scanTimes(200, SCAN_PACE.first))
const rescanned = scene.beats('swap-and-rescan', scanTimes(1300, SCAN_PACE.first))
/** Stays on "book" while the source is swapped, then starts over */
const cursor = computed(() => (rescanned.value || scanned.value) - 1)

const layout = scene.keyframes<PromptLayout>({ 'predicts-english': 'single', 'two-conditions': 'columns' })
const source = scene.keyframes<Source>({ 'predicts-english': 'none', 'source': 'correct', 'swap-and-rescan': 'unrelated' })
</script>

<template>
  <SceneStage>
    <RainReading :show="scene.at('predicts-english')" reads predicts english />
    <StageNote :show="scene.since('demonstrations')" />
    <StageNote side="left" :show="scene.since('two-conditions')">{{ FLORES_LABEL }}</StageNote>
    <template #html>
      <PromptPair
        :layout="layout"
        :show="scene.since('demonstrations')"
        :source="source"
        :show-english="scene.since('translation-given')"
        :cursor="cursor"
        :show-unrelated-name="scene.since('name-unrelated')"
        :show-correct-name="scene.since('name-correct')"
        :show-title="scene.since('score-title')"
      />
    </template>
  </SceneStage>
</template>
