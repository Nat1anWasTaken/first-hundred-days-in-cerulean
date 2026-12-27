<script setup lang="ts">
import type { PairingModel } from '../shared/PairingChart.vue'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import PairingChart from '../shared/PairingChart.vue'
import { BOOK_ANGLE, TRAINING_LENGTH, TRAINING_PROGRESS } from './arrows'
import TaskSentence from './TaskSentence.vue'
import TrainingArrows from './TrainingArrows.vue'

/** The model whose vectors only changed direction during training */
const STEPS = [
  'second-update', // prelude: last picture of TurningScene
  'third-row-open',
  'expectation',
  'chinese-original',
  'chinese-shuffle',
  'fake-french',
  'fake-french-original',
  'fake-french-shuffle',
  'compare-rows',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const MODELS: PairingModel[] = ['frozen', 'masked', 'directionOnly']
const KNOWN: PairingModel[] = ['frozen', 'masked']

/** The Chinese scores leave, the task changes, the Fake-French scores appear */
const change = scene.beats('fake-french', [500, 1400])
const language = computed(() => change.value > 0 ? 'fakeFrench' : 'zh')

const originals = computed(() => {
  if (scene.at('fake-french') && change.value < 2)
    return []
  return scene.within('chinese-original', 'chinese-shuffle') || scene.since('fake-french-original') ? MODELS : KNOWN
})
const shuffled = computed(() => {
  if (!originals.value.length)
    return []
  return scene.at('chinese-shuffle') || scene.since('fake-french-shuffle') ? MODELS : KNOWN
})
const isSecondRowDimmed = computed(() => scene.within('expectation', 'chinese-shuffle') || scene.at('compare-rows'))
</script>

<template>
  <SceneStage>
    <TrainingArrows
      :show="scene.at('second-update')"
      show-line
      :progress="TRAINING_PROGRESS.secondUpdate"
      :book-length="TRAINING_LENGTH.book"
      :book-angle="BOOK_ANGLE.secondUpdate"
      :shu-length="TRAINING_LENGTH.shu"
      :circle="TRAINING_LENGTH.book"
      :previous-angle="BOOK_ANGLE.firstUpdate"
    />
    <TaskSentence :language="language" :show="scene.since('third-row-open')" />
    <PairingChart
      :show="scene.since('third-row-open')"
      :models="MODELS"
      :originals="originals"
      :shuffled="shuffled"
      :dimmed="isSecondRowDimmed ? ['masked'] : []"
      :language="language"
    />
    <StageNote :show="scene.at('second-update')" />
    <StageNote side="left">seed 42</StageNote>
  </SceneStage>
</template>
