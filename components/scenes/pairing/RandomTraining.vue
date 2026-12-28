<script setup lang="ts">
import { TRAINING } from '../../../data/experiments'
import { MODELS } from '../../../data/models'
import { FIGURE, rowCenter, UNSEEN_ROWS } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'

/** How Random was trained: table and Transformer from scratch, while 「書」 and 「雨」 never change */
defineProps<{
  show: boolean
  /** The training data is shown */
  fed: boolean
  /** Transformer and seen rows have learned from it */
  trained: boolean
  /** Points out that the unseen rows still have their first values */
  showUnchanged: boolean
}>()

const { band, transformer, table } = FIGURE
const RIGHT = table.x + table.width
const ROWS = UNSEEN_ROWS.map((row, i) => ({ y: rowCenter(row), character: ['書', '雨'][i] }))
/** Joins the two rows to their remark */
const BRACKET = { x: RIGHT + 58, top: ROWS[0].y, bottom: ROWS[1].y }
</script>

<template>
  <Fade :show="show" :delay="300">
    <text class="t-title" :x="MARGIN" :y="band.y + 23">{{ MODELS.random.name }}</text>
    <ModelFigure
      :trained-on="trained ? MODELS.random.languages : []"
      :table-trained-on="trained ? MODELS.random.languages : []"
      band-to-table
      :band-languages="MODELS.random.languages"
      :band-amount="TRAINING.amount"
      :show-band="fed"
      table-color="var(--google-ink)"
      :table-seed="23"
      :drift="trained ? 1 : 0"
      :locked-rows="UNSEEN_ROWS"
    >
      <g v-for="{ y, character } in ROWS" :key="character">
        <rect
          :x="table.x - 3"
          :y="y - 13"
          :width="table.width + 6"
          height="26"
          rx="5"
          fill="var(--lang-zh)"
          fill-opacity="0.12"
          stroke="var(--lang-zh)"
          stroke-width="2.5"
        />
        <text :x="RIGHT + 16" :y="y" dominant-baseline="central" style="font-size: 28px; font-weight: 500">{{ character }}</text>
      </g>
      <Fade :show="fed">
        <text class="t-label muted" :x="RIGHT + 14" :y="transformer.y + transformer.height / 2" dominant-baseline="central">訓練時遮掉未見 token</text>
      </Fade>
      <Fade :show="showUnchanged">
        <path :d="`M${BRACKET.x} ${BRACKET.top}h8V${BRACKET.bottom}h-8`" fill="none" stroke="var(--lang-zh)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <text class="t-body" :x="BRACKET.x + 22" :y="(BRACKET.top + BRACKET.bottom) / 2" dominant-baseline="central" style="font-weight: 500">還是隨機初始值</text>
      </Fade>
    </ModelFigure>
  </Fade>
</template>
