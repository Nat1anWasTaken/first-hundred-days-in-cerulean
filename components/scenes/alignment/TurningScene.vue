<script setup lang="ts">
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import PairingChart from '../shared/PairingChart.vue'
import { BOOK_ANGLE, TRAINING_ARROWS, TRAINING_LENGTH, TRAINING_PROGRESS } from './arrows'
import TaskSentence from './TaskSentence.vue'
import TrainingArrows from './TrainingArrows.vue'
import VectorArrow from './VectorArrow.vue'

/** book can also turn. Training from the start with every length held fixed. */
const STEPS = [
  'fake-french-chart', // prelude: last picture of ThreeModelsScene
  'unit-arrows',
  'book-turns',
  'end-of-training',
  'back-to-start',
  'first-update',
  'back-on-circle',
  'second-update',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** Other Chinese candidates of the lookup; all further from book than 「書」 */
const CANDIDATES = [
  { word: '車', angle: 98 },
  { word: '茶', angle: 152 },
  { word: '門', angle: 212 },
  { word: '窗', angle: 300 },
]

const { unit, shu, book, trained, pushedOff } = TRAINING_LENGTH

/** The second update repeats both halves of the first one */
const secondUpdate = scene.beats('second-update', [1300])
const isPushedOff = computed(() => scene.at('first-update') || (scene.at('second-update') && !secondUpdate.value))

const lengths = scene.keyframes({
  'fake-french-chart': { shu: unit, book: unit },
  // Training only made book longer; 「書」 was scaled up afterwards
  'end-of-training': { shu, book: trained },
  'back-to-start': { shu, book },
})
const bookAngle = scene.keyframes({
  'fake-french-chart': BOOK_ANGLE.start,
  'book-turns': BOOK_ANGLE.turned,
  'back-to-start': BOOK_ANGLE.start,
  'first-update': BOOK_ANGLE.firstUpdate,
  'second-update': BOOK_ANGLE.secondUpdate,
})
const previousAngle = scene.keyframes<number | undefined>({
  'fake-french-chart': undefined,
  'book-turns': BOOK_ANGLE.start,
  'end-of-training': undefined,
  'first-update': BOOK_ANGLE.start,
  'second-update': BOOK_ANGLE.firstUpdate,
})
const progress = scene.keyframes({
  'fake-french-chart': 1,
  'back-to-start': 0,
  'first-update': TRAINING_PROGRESS.firstUpdate,
  'second-update': TRAINING_PROGRESS.secondUpdate,
})
const circle = scene.keyframes({ 'fake-french-chart': unit, 'end-of-training': 0, 'back-to-start': book })
</script>

<template>
  <SceneStage>
    <TaskSentence language="fakeFrench" :show="scene.at('fake-french-chart')" />
    <PairingChart
      :show="scene.at('fake-french-chart')"
      :models="['frozen', 'masked', 'maskedScaled']"
      :shuffled="['frozen', 'masked', 'maskedScaled']"
      :dimmed="['masked']"
      language="fakeFrench"
    />
    <Fade :show="scene.within('unit-arrows', 'book-turns')">
      <VectorArrow
        v-for="{ word, angle } in CANDIDATES"
        :key="word"
        :x="TRAINING_ARROWS.x"
        :y="TRAINING_ARROWS.y"
        :length="unit * TRAINING_ARROWS.scale"
        :angle="angle"
        :label="word"
        :thickness="4"
        color="#8ab4f8"
      />
    </Fade>
    <TrainingArrows
      :show="scene.since('unit-arrows')"
      :show-line="scene.since('end-of-training')"
      :progress="progress"
      :book-length="isPushedOff ? pushedOff : lengths.book"
      :book-angle="bookAngle"
      :shu-length="lengths.shu"
      :shu-enlarged="scene.at('end-of-training') ? trained : 0"
      :circle="circle"
      :previous-angle="previousAngle"
      :previous-length="lengths.book"
    />
    <StageNote :show="scene.since('unit-arrows')" />
    <StageNote side="left" :show="scene.at('fake-french-chart') || scene.since('back-to-start')">seed 42</StageNote>
  </SceneStage>
</template>
