<script setup lang="ts">
import { FOUR_LANGUAGES, LANGUAGES } from '../../../data/languages'
import EmbeddingTable from '../../geometry/EmbeddingTable.vue'
import LanguageBand from '../../geometry/LanguageBand.vue'
import { CHART } from '../../charts/layout'
import Fade from '../../stage/Fade.vue'
import { MODEL_ROWS } from './layout'

/** Training from random vectors, in the still empty chart row: 「書」 and 「雨」 never change */
defineProps<{ show: boolean, trained: boolean }>()

const BAND = { x: 350, width: 190, height: 24 }
const TABLE = { x: 602, width: 200, height: 84, rows: 6 }
const ROW_HEIGHT = TABLE.height / TABLE.rows
/** Table rows, counted from the top */
const TRAINED_ROWS = [{ row: 0, language: 'en' }, { row: 2, language: 'es' }, { row: 3, language: 'de' }, { row: 5, language: 'ru' }] as const
const UNSEEN_ROWS = [{ row: 1, character: '書' }, { row: 4, character: '雨' }]

/** Interrupts the grid of the chart, so that the drawing does not read as data */
const CLEARED = { x: CHART.x - 2, y: -2, width: CHART.width + 4, height: TABLE.height + 4 }

const rowY = (row: number) => (row + 0.5) * ROW_HEIGHT
</script>

<template>
  <Fade :show="show" :delay="450">
    <g :transform="`translate(0 ${MODEL_ROWS.random - TABLE.height / 2})`">
      <rect v-bind="CLEARED" fill="white" />
      <g :transform="`translate(${BAND.x} 16)`">
        <LanguageBand :width="BAND.width" :height="BAND.height" :languages="FOUR_LANGUAGES" />
        <text class="t-label muted" y="48">訓練時遮掉未見 token</text>
      </g>
      <path
        :d="`M${BAND.x + BAND.width + 10} 28H${TABLE.x - 22}m-8 -6l8 6l-8 6`"
        fill="none"
        stroke="var(--google-gray)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <rect
        v-for="{ row, language } in TRAINED_ROWS"
        :key="row"
        :x="TABLE.x - 11"
        :y="rowY(row) - 5"
        width="6"
        height="10"
        rx="2"
        :fill="LANGUAGES[language].color"
      />
      <EmbeddingTable
        :x="TABLE.x"
        :width="TABLE.width"
        :height="TABLE.height"
        :rows="TABLE.rows"
        :columns="14"
        :drift="trained ? 1 : 0"
        :locked-rows="UNSEEN_ROWS.map(r => r.row)"
        :highlights="UNSEEN_ROWS.map(({ row }) => ({ row, color: 'var(--lang-zh)' }))"
      />
      <text
        v-for="{ row, character } in UNSEEN_ROWS"
        :key="character"
        class="t-body"
        :x="TABLE.x + TABLE.width + 12"
        :y="rowY(row)"
        dominant-baseline="central"
      >{{ character }}</text>
    </g>
  </Fade>
</template>
