<script setup lang="ts">
import { HEADS } from '../../../data/attention'
import AttentionTitle from '../september/AttentionTitle.vue'
import { ROW_Y } from '../september/layout'
import PeriodShareBars from '../september/PeriodShareBars.vue'
import AttentionArcs from '../shared/AttentionArcs.vue'
import SentenceRow from '../shared/SentenceRow.vue'
import { bertSentence, gpt2Sentence } from '../shared/sentences'

/** Last picture of SeptemberScene: BERT looks at [SEP], GPT-2 at the period */
const BERT_COLOR = 'var(--model-bert)'
const GPT2_COLOR = 'var(--model-gpt2)'
const { separator, period } = HEADS
</script>

<template>
  <g>
    <AttentionTitle model="GPT-2" />
    <SentenceRow :transform="`translate(0 ${ROW_Y.upper})`" model="BERT" :color="BERT_COLOR" :sentence="bertSentence" :heads="[separator.name]" :head="separator.name">
      <AttentionArcs :targets="separator.looksAt.map(i => bertSentence.x[i])" :color="BERT_COLOR" />
    </SentenceRow>
    <SentenceRow :transform="`translate(0 ${ROW_Y.lower})`" model="GPT-2" :color="GPT2_COLOR" :sentence="gpt2Sentence" :heads="[period.name]" :head="period.name" hide-future>
      <AttentionArcs :targets="period.looksAt.map(i => gpt2Sentence.x[i])" :color="GPT2_COLOR" />
    </SentenceRow>
    <PeriodShareBars show-uniform show-head />
  </g>
</template>
