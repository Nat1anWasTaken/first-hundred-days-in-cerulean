<script setup lang="ts">
import type { SceneRange } from '../../composables/useScene'
import { useScene } from '../../composables/useScene'
import { FOUR_LANGUAGES } from '../../data/languages'
import { MODELS } from '../../data/models'
import SceneStage from '../stage/SceneStage.vue'
import TiedModelDiagram from './TiedModelDiagram.vue'
import WordAnalogy from './WordAnalogy.vue'

/**
 * The core idea below the slide title: meaning as vectors, shown with king and
 * queen, and Chinese in the same space. Then the model, whose two ends
 * are this one table; then the table is frozen and only the body is
 * retrained, without Chinese. Positions are an illustration.
 */
const STEPS = ['vectors', 'analogy', 'chinese', 'tied', 'frozen'] as const
const props = defineProps<SceneRange>()
const scene = useScene(STEPS, props)

const MODEL = { x: 80, y: 122, width: 820, height: 300 }
</script>

<template>
  <SceneStage>
    <template v-if="!scene.since('tied')">
      <g transform="translate(360 306)">
        <WordAnalogy :show-difference="scene.since('analogy')" :show-chinese="scene.since('chinese')" />
      </g>
      <text class="t-body" x="655" y="230">每個 token 都是一個向量</text>
      <template v-if="scene.since('analogy')">
        <text class="t-heading" x="655" y="290">queen − king</text>
        <text class="t-heading" x="655" y="322">≈ woman − man</text>
      </template>
      <text v-if="scene.since('chinese')" class="t-body" x="655" y="382">中文也在同一個空間裡</text>
    </template>

    <TiedModelDiagram
      v-else
      v-bind="MODEL"
      input="國王"
      :table-languages="MODELS.multilingual.languages"
      :trained-on="scene.since('frozen') ? FOUR_LANGUAGES : MODELS.multilingual.languages"
      show-tie
      :frozen="scene.since('frozen')"
      body-tag="只重練這裡，沒讀過中文"
    />
    <text v-if="scene.since('frozen')" class="t-heading middle" x="490" y="492">光靠 Embedding，模型還用得上中文嗎？</text>
  </SceneStage>
</template>
