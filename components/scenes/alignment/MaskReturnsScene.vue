<script setup lang="ts">
import type { PairingModel } from '../shared/PairingChart.vue'
import { computed } from 'vue'
import { useScene } from '../../../composables/useScene'
import PairingDiagram from '../../geometry/PairingDiagram.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import PairingChart from '../shared/PairingChart.vue'
import RainSentence from '../shared/RainSentence.vue'
import BrokenAlignmentPicture from '../shared/BrokenAlignmentPicture.vue'
import HitRateColumn from './HitRateColumn.vue'
import { ROW_ORDER } from './layout'
import MeanShuffleScores from './MeanShuffleScores.vue'
import ModelRows from './ModelRows.vue'
import PairingTrio from './PairingTrio.vue'

/** A third model: trainable, but with the mask back. Lookup first, then shuffling. */
const STEPS = [
  'mean-and-shuffle', // prelude: last picture of UnmaskedModelScene
  'two-models',
  'copy-second-model',
  'mask-returns',
  'book-moves',
  'two-hit-rates',
  'third-hit-rate',
  'three-characters',
  'swap-labels',
  'three-originals',
  'two-shuffled',
  'third-shuffled',
  'first-and-third',
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/** Training picture and 「書、雨、書」, to the right of the model names */
const TRAINING = { x: 100, y: 31, scale: 0.88 }
const CHARACTERS = { x: 610, y: 302, scale: 1.1 }

const TWO_MODELS: PairingModel[] = ['frozen', 'unmasked']
const models = scene.keyframes<PairingModel[]>({ 'mean-and-shuffle': TWO_MODELS, 'copy-second-model': ROW_ORDER })

/** With the mask the copy gets its own name. From here on the names belong to the final chart. */
const chartHasNames = computed(() => scene.since('mask-returns'))
const shuffled = scene.keyframes<PairingModel[]>({
  'mean-and-shuffle': [],
  'two-shuffled': TWO_MODELS,
  'third-shuffled': ROW_ORDER,
})
const dimmed = computed<PairingModel[]>(() => scene.at('third-hit-rate', 'first-and-third') ? ['unmasked'] : [])

const showTraining = computed(() => scene.within('copy-second-model', 'book-moves'))
const showCharacters = computed(() => scene.within('three-characters', 'swap-labels'))
</script>

<template>
  <SceneStage>
    <MeanShuffleScores :show="scene.at('mean-and-shuffle')" show-originals mean="dimmed" :shuffled="TWO_MODELS" />
    <Fade :show="scene.at('mean-and-shuffle')">
      <PairingTrio original="shown" mean="dimmed" shuffle="shown" swapped />
    </Fade>
    <RainSentence :show="scene.at('mean-and-shuffle') || scene.since('three-characters')" answer />

    <ModelRows v-if="!chartHasNames" :models="models" third-is-copy />
    <PairingChart
      v-else
      :models="ROW_ORDER"
      :originals="scene.since('three-originals') ? ROW_ORDER : []"
      :shuffled="shuffled"
      :dimmed="dimmed"
      :show-scale="scene.since('three-originals')"
    />

    <Fade :show="showTraining">
      <BrokenAlignmentPicture
        v-bind="TRAINING"
        :masked="scene.since('mask-returns')"
        :pinned="false"
        :gradient="scene.since('mask-returns') ? 'transformer' : 'table'"
        :trained="scene.since('book-moves')"
      />
    </Fade>
    <HitRateColumn
      :show="scene.within('two-hit-rates', 'third-hit-rate')"
      :models="ROW_ORDER"
      :revealed="scene.since('third-hit-rate') ? ROW_ORDER : TWO_MODELS"
      :dimmed="dimmed"
    />
    <Fade :show="showCharacters">
      <PairingDiagram v-bind="CHARACTERS" :pairing="scene.since('swap-labels') ? 'shuffle' : 'original'" />
    </Fade>
    <StageNote :show="scene.at('mean-and-shuffle') || showTraining || showCharacters">{{ scene.at('mean-and-shuffle') ? '連線為示意' : '示意' }}</StageNote>
  </SceneStage>
</template>
