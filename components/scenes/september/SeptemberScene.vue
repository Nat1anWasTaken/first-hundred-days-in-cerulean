<script setup lang="ts">
import type { SceneRange } from '../../../composables/useScene'
import type { Sentence } from '../shared/sentences'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { HEADS } from '../../../data/attention'
import Fade from '../../stage/Fade.vue'
import { CENTER, MARGIN, STAGE } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import { ATTENTION_BOX } from '../shared/gpt2Architecture'
import AttentionArcs from '../shared/AttentionArcs.vue'
import AttentionTitle, { TITLE_Y } from './AttentionTitle.vue'
import FoundationsList from './FoundationsList.vue'
import Gpt2Architecture from '../shared/Gpt2Architecture.vue'
import PeriodShareBars from './PeriodShareBars.vue'
import SentenceRow from '../shared/SentenceRow.vue'
import { bertSentence, commaSentence, gpt2Sentence } from '../shared/sentences'

/**
 * All of September. GPT-2's architecture, then a zoom into its Self-Attention:
 * one sentence, one word (`went`), and where different heads look from it.
 * First BERT alone, then GPT-2 below it, then two GPT-2 heads.
 */
const STEPS = [
  'blank', // prelude: the picture fades in
  'basics',
  'self-attention',
  'bert-broad',
  'bert-next-token',
  'bert-periods',
  'bert-separator',
  'gpt2-self',
  'gpt2-previous-token',
  'gpt2-period',
  'period-share',
  'period-and-comma',
] as const

const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const BERT_COLOR = 'var(--model-bert)'
const GPT2_COLOR = 'var(--model-gpt2)'

/** Text baselines of the rows */
const ROW_Y = { single: 312, upper: 192, lower: 328, pairUpper: 236, pairLower: 396 }
/** Name of the punctuation mark, below the sentence */
const LANDING_LABEL_Y = 30
/** Old lines are gone before new ones are drawn */
const AFTER_FADE = 250
const AFTER_ZOOM = 1100
const AFTER_SPLIT = 900

const xOf = (sentence: Sentence, looksAt: readonly number[]) => looksAt.map(i => sentence.x[i])

// Zoom: the sentence sits inside the Self-Attention box and both grow together
const ZOOM_SCALE = 4.4
const SENTENCE_CENTER_Y = -9
const zoom = scene.tween({ 'blank': 0, 'bert-broad': 1 }, { duration: DURATION.slow })
const ramp = (from: number, to: number) => Math.min(Math.max((zoom.value - from) / (to - from), 0), 1)
const camera = computed(() => {
  const t = zoom.value
  return {
    x: ATTENTION_BOX.x + (CENTER.x - ATTENTION_BOX.x) * t,
    y: ATTENTION_BOX.y + (ROW_Y.single + SENTENCE_CENTER_Y - ATTENTION_BOX.y) * t,
    scale: ZOOM_SCALE ** t,
  }
})
const architectureTransform = computed(() => {
  const { x, y, scale } = camera.value
  return `translate(${x} ${y}) scale(${scale}) translate(${-ATTENTION_BOX.x} ${-ATTENTION_BOX.y})`
})
const sentenceTransform = computed(() => {
  const { x, y, scale } = camera.value
  return `translate(${x} ${y}) scale(${scale / ZOOM_SCALE}) translate(${-CENTER.x} ${-ROW_Y.single - SENTENCE_CENTER_Y})`
})

// Rows
const bertY = scene.tween({ 'blank': ROW_Y.single, 'gpt2-self': ROW_Y.upper }, { duration: DURATION.move })
const gpt2Y = scene.tween({
  'blank': ROW_Y.single,
  'gpt2-self': ROW_Y.lower,
  'period-and-comma': ROW_Y.pairUpper,
}, { duration: DURATION.move })

const bertHead = scene.keyframes({
  'blank': HEADS.broad.name,
  'bert-next-token': HEADS.nextToken.name,
  'bert-periods': HEADS.bertPeriod.name,
  'bert-separator': HEADS.separator.name,
})
const gpt2Head = scene.keyframes({
  'blank': HEADS.self.name,
  'gpt2-previous-token': HEADS.previousToken.name,
  'gpt2-period': HEADS.period.name,
})

/** 11-6 and 8-7 share two lines: their ends move from the periods to the [SEP]s */
const boundaryTargets = scene.keyframes({
  'blank': xOf(bertSentence, HEADS.bertPeriod.looksAt),
  'bert-separator': xOf(bertSentence, HEADS.separator.looksAt),
})

const barsShown = scene.beats('period-share', [500, 1500])
</script>

<template>
  <SceneStage>
    <g v-if="zoom < 1" :transform="architectureTransform" :opacity="1 - ramp(0.35, 0.8)">
      <Fade :show="scene.since('basics')">
        <FoundationsList :lit="scene.since('self-attention')" />
      </Fade>
      <Fade :show="scene.since('basics')" :delay="250">
        <Gpt2Architecture :lit="scene.since('self-attention')" :attention-label="1 - ramp(0, 0.25)" />
      </Fade>
    </g>

    <Fade :show="scene.since('bert-broad')" :delay="700">
      <AttentionTitle :model="scene.since('gpt2-self') ? 'GPT-2' : 'BERT'" />
      <text class="t-note muted end" :x="STAGE.width - MARGIN" :y="TITLE_Y">注意力模式示意</text>
    </Fade>

    <Fade :show="scene.since('gpt2-self')" :duration="300" :delay="350">
      <SentenceRow
        :transform="`translate(0 ${gpt2Y})`" model="GPT-2" :color="GPT2_COLOR" :sentence="gpt2Sentence"
        :heads="[HEADS.self.name, HEADS.previousToken.name, HEADS.period.name]" :head="gpt2Head"
        :hide-future="scene.since('gpt2-self')"
      >
        <AttentionArcs :show="scene.at('gpt2-self')" :targets="xOf(gpt2Sentence, HEADS.self.looksAt)" :color="GPT2_COLOR" :delay="AFTER_SPLIT" />
        <AttentionArcs :show="scene.at('gpt2-previous-token')" :targets="xOf(gpt2Sentence, HEADS.previousToken.looksAt)" :color="GPT2_COLOR" :delay="AFTER_FADE" />
        <AttentionArcs :show="scene.since('gpt2-period')" :targets="xOf(gpt2Sentence, HEADS.period.looksAt)" :color="GPT2_COLOR" :delay="AFTER_FADE" />
        <Fade :show="scene.since('period-and-comma')" :delay="800">
          <text class="t-label middle" :x="xOf(gpt2Sentence, HEADS.period.looksAt)[0]" :y="LANDING_LABEL_Y" :style="{ fill: GPT2_COLOR }">句點</text>
        </Fade>
      </SentenceRow>
    </Fade>

    <Fade :show="!scene.since('period-and-comma')" :duration="300">
      <g :transform="sentenceTransform" :opacity="ramp(0.2, 0.55)">
        <SentenceRow
          :transform="`translate(0 ${bertY})`" model="BERT" :color="BERT_COLOR" :sentence="bertSentence"
          :heads="[HEADS.broad.name, HEADS.nextToken.name, HEADS.bertPeriod.name, HEADS.separator.name]" :head="bertHead"
        >
          <AttentionArcs :show="scene.at('bert-broad')" :targets="xOf(bertSentence, HEADS.broad.looksAt)" :color="BERT_COLOR" thin :delay="AFTER_ZOOM" />
          <AttentionArcs :show="scene.at('bert-next-token')" :targets="xOf(bertSentence, HEADS.nextToken.looksAt)" :color="BERT_COLOR" :delay="AFTER_FADE" />
          <AttentionArcs :show="scene.since('bert-periods')" :targets="boundaryTargets" :color="BERT_COLOR" :delay="AFTER_FADE" />
        </SentenceRow>
      </g>
    </Fade>

    <Fade :show="scene.at('period-share')" :duration="300">
      <PeriodShareBars :show-uniform="barsShown >= 1" :show-head="barsShown >= 2" />
    </Fade>

    <Fade :show="scene.since('period-and-comma')" :delay="800">
      <SentenceRow
        :transform="`translate(0 ${ROW_Y.pairLower})`" model="GPT-2" :color="GPT2_COLOR" :sentence="commaSentence"
        :heads="[HEADS.comma.name]" :head="HEADS.comma.name" hide-future
      >
        <AttentionArcs :show="scene.since('period-and-comma')" :targets="xOf(commaSentence, HEADS.comma.looksAt)" :color="GPT2_COLOR" :delay="1100" />
        <text class="t-label middle" :x="xOf(commaSentence, HEADS.comma.looksAt)[0]" :y="LANDING_LABEL_Y" :style="{ fill: GPT2_COLOR }">逗號</text>
      </SentenceRow>
    </Fade>

  </SceneStage>
</template>
