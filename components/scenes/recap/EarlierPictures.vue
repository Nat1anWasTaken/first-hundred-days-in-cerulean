<script setup lang="ts">
import { HEADS } from '../../../data/attention'
import { LAB_4, LAB_5 } from '../../../data/labs'
import MidtermPicture from '../shared/MidtermPicture.vue'
import PerplexityTable from '../shared/PerplexityTable.vue'
import { HEADER_Y } from '../shared/octoberLayout'
import { MARGIN } from '../../stage/layout'
import AttentionArcs from '../shared/AttentionArcs.vue'
import Gpt2Architecture from '../shared/Gpt2Architecture.vue'
import SentenceRow from '../shared/SentenceRow.vue'
import { gpt2Sentence } from '../shared/sentences'
import { thumbnailTransform } from './camera'

/** Pictures of the past weeks, small, each at its own stop on the time line */
const props = defineProps<{ show: boolean }>()

const labs = [{ id: 'lab4', lab: LAB_4 }, { id: 'lab5', lab: LAB_5 }] as const

/** `went` looking at the period */
const PERIOD_ROW_Y = 312
const GPT2_COLOR = 'var(--model-gpt2)'
const periodX = HEADS.period.looksAt.map(i => gpt2Sentence.x[i])
</script>

<template>
  <g :style="{ opacity: props.show ? 1 : 0, transition: 'opacity 600ms ease' }" aria-hidden="true">
    <g :transform="thumbnailTransform('lab1')">
      <Gpt2Architecture />
    </g>
    <g :transform="thumbnailTransform('lab3')">
      <SentenceRow
        :transform="`translate(0 ${PERIOD_ROW_Y})`" model="GPT-2" :color="GPT2_COLOR" :sentence="gpt2Sentence"
        :heads="[HEADS.period.name]" :head="HEADS.period.name" hide-future
      >
        <AttentionArcs :targets="periodX" :color="GPT2_COLOR" />
      </SentenceRow>
    </g>
    <g v-for="{ id, lab } in labs" :key="id" :transform="thumbnailTransform(id)">
      <text class="t-title" :x="MARGIN" :y="HEADER_Y">{{ lab.model }}</text>
      <PerplexityTable :caption="lab.benchmark" :scores="lab.scores" />
    </g>
    <g :transform="thumbnailTransform('midterm')">
      <MidtermPicture result />
    </g>
  </g>
</template>
