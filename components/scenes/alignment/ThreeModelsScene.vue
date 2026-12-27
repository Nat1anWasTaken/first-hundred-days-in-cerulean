<script setup lang="ts">
import type { PairingModel } from '../shared/PairingChart.vue'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import PairingChart from '../shared/PairingChart.vue'
import TaskSentence from './TaskSentence.vue'

/** Scaling the input brings back only part of the reliance on the original pairing */
const STEPS = [
  'two-scales', // prelude: last picture of ScaleTestScene
  'frozen-on-top',
  'seed-43',
  'seed-42-again',
  'fake-french',
  'fake-french-original',
  'fake-french-shuffle',
  'fake-french-scaled',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const ALL: PairingModel[] = ['frozen', 'masked', 'maskedScaled']

const models = scene.keyframes<PairingModel[]>({ 'two-scales': ['masked', 'maskedScaled'], 'frozen-on-top': ALL })
const originals = scene.keyframes<PairingModel[]>({
  'two-scales': ALL,
  'fake-french': [],
  'fake-french-original': ['frozen'],
  'fake-french-scaled': ALL,
})
const shuffled = scene.keyframes<PairingModel[]>({
  'two-scales': ALL,
  'fake-french': [],
  'fake-french-shuffle': ['frozen'],
  'fake-french-scaled': ALL,
})

/** The two rows move down before the first model appears above them */
const roomOnTop = scene.beats('frozen-on-top', [650])

/** The Chinese scores leave before the task changes */
const chineseGone = scene.beats('fake-french', [500])
const language = computed(() => chineseGone.value ? 'fakeFrench' : 'zh')
const seed = computed(() => scene.at('seed-43') ? 43 : 42)
</script>

<template>
  <SceneStage>
    <TaskSentence :language="language" />
    <PairingChart
      :models="models"
      :originals="originals"
      :shuffled="shuffled"
      :pending="roomOnTop ? [] : ['frozen']"
      :dimmed="scene.at('fake-french-scaled') ? ['masked'] : []"
      :language="language"
      :seed="seed"
    />
    <StageNote side="left">seed {{ seed }}</StageNote>
  </SceneStage>
</template>
