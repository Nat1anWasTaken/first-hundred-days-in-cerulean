<script setup lang="ts">
import { useScene } from '../../../composables/useScene'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { FIGURE, ROW, rowCenter } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import Fade from '../../stage/Fade.vue'
import { MARGIN } from '../../stage/layout'
import SceneStage from '../../stage/SceneStage.vue'
import StarField from './StarField.vue'

/** Q&A backup: the Transformer is fixed, where its Chinese rows come from is open */
const STEPS = [
  'panorama', // prelude: end of ClosingSkyScene
  'tried',
  'open',
] as const
const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const MODEL = { x: 335, y: 64, scale: 0.8 }
const rowX = MODEL.x + (FIGURE.table.x - 10) * MODEL.scale
const rowY = MODEL.y + rowCenter(ROW.shu) * MODEL.scale

/** `lines` ends at x = `end`, where the connection to the row starts */
const SOURCES = [
  { y: 196, end: 226, lines: ['自訓的多語言模型'] },
  { y: 236, end: 226, lines: ['Qwen3-0.6B-Base'] },
  { y: 380, end: 386, lines: ['用多少中文資料，才能只學出這些列？'], open: true },
  { y: 430, end: 386, lines: ['從其他語言的 token 學到產生向量的方法，', '再拿來產生中文列？'], open: true },
]
const connection = (source: typeof SOURCES[number]) =>
  `M${source.end} ${source.y}C${source.end + 120} ${source.y} ${rowX - 130} ${rowY} ${rowX} ${rowY}`
const isShown = (source: typeof SOURCES[number]) => !source.open || scene.since('open')
</script>

<template>
  <SceneStage>
    <text class="t-title" :x="MARGIN" y="84">這些向量還能從哪裡來？</text>

    <ModelFigure v-bind="MODEL" :trained-on="FOUR_LANGUAGES" :band-languages="FOUR_LANGUAGES" table-color="var(--google-gray)" show-band shu />
    <text class="t-label row-name" :x="MODEL.x + (FIGURE.table.x + FIGURE.table.width + 14) * MODEL.scale" :y="rowY" dominant-baseline="central">中文列</text>

    <text class="t-note muted" :x="MARGIN" y="164">已經試過</text>
    <Fade :show="scene.since('open')">
      <text class="t-note muted" :x="MARGIN" y="348">還沒驗證</text>
    </Fade>
    <Fade v-for="source in SOURCES" :key="source.lines[0]" :show="isShown(source)">
      <text class="t-label" :x="MARGIN">
        <tspan v-for="(line, i) in source.lines" :key="line" :x="MARGIN" :y="source.y + 6 + i * 24">{{ line }}</tspan>
      </text>
      <path :d="connection(source)" fill="none" :stroke="source.open ? 'var(--google-gray)' : 'var(--lang-zh)'" stroke-width="2.2" :stroke-dasharray="source.open ? '6 6' : undefined" />
    </Fade>

    <template #html>
      <Fade as="div" :show="!scene.since('tried')" :duration="900">
        <StarField :progress="3" />
      </Fade>
    </template>
  </SceneStage>
</template>

<style scoped>
.stage-root svg .row-name {
  fill: var(--lang-zh-dark);
}
</style>
