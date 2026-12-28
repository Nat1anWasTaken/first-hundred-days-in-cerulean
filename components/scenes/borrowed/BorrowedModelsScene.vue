<script setup lang="ts">
import type { ComparedModel } from '../shared/EnglishComparison.vue'
import type { PartsLayout } from '../shared/englishLayout'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { english } from '../../../data/geometry'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import { BOOK_INDEX } from '../../../data/prompts'
import Filmstrip from '../../geometry/Filmstrip.vue'
import { FIGURE } from '../../geometry/modelFigure'
import ModelFigure from '../../geometry/ModelFigure.vue'
import PromptExample from '../../geometry/PromptExample.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import EnglishComparison from '../shared/EnglishComparison.vue'
import { PROMPT, ROW_Y, SIGN_X, signLayout } from '../shared/englishLayout'
import ModelParts from '../shared/ModelParts.vue'
import { COMPARED } from './compared'
import ModelSign from './ModelSign.vue'

/** ④ The fourth cell opens. Two embeddings, each under lock with a new Transformer; then the English scores */
const STEPS = [
  'filmstrip', // prelude: last picture of ToBorrowedScene
  'own-model', // equals <OpeningPicture :part="4" />
  'own-model-aside',
  'qwen-arrives',
  'embeddings-taken',
  'new-transformers',
  'trained',
  'prompt',
  'unrelated-scores',
  'own-correct',
  'qwen-correct', // first picture of BorrowedChineseScene
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

/* Two columns: complete model first, then its embedding on top of a new Transformer */

const COLUMN_CENTER = [245, 735]
const HEADING_Y = 62
/** Scale and top offset of the complete models */
const SOURCE = { scale: 0.9, y: 46 }
const TABLE_Y = 88
const TRANSFORMER_TOP = 322
const BAND_Y = 470
const ARROW_GAP = 8

const { scale } = SOURCE
const { transformer, band, table } = FIGURE
const partWidth = table.width * scale
/** Below the languages of the left table; the right column keeps the same line */
const tableBottom = TABLE_Y + (table.height + FIGURE.tableBand.gap + FIGURE.tableBand.height) * scale
const transformerBottom = TRANSFORMER_TOP + transformer.height * scale

const sourcePlace = (column: number) => column === 0 && !scene.since('own-model-aside')
  ? { x: 0, y: 0, scale: 1 }
  : { x: COLUMN_CENTER[column] - 490 * scale, y: SOURCE.y, scale }

function partsLayout(column: number): PartsLayout {
  if (scene.since('prompt'))
    return signLayout(SIGN_X, ROW_Y[column])
  const left = COLUMN_CENTER[column] - partWidth / 2
  const source = sourcePlace(column)
  return {
    table: scene.since('embeddings-taken')
      ? { x: left, y: TABLE_Y, width: partWidth, height: table.height * scale, pin: 32 }
      : {
          x: source.x + table.x * source.scale,
          y: source.y + table.y * source.scale,
          width: table.width * source.scale,
          height: table.height * source.scale,
          pin: 32,
        },
    transformer: { x: COLUMN_CENTER[column] - 490 * scale, y: TRANSFORMER_TOP - transformer.y * scale, scale },
    band: { x: left, y: BAND_Y, width: partWidth, height: band.height },
  }
}

const columns = computed(() => COMPARED.map((model, i) => ({
  ...model,
  /** What the complete model was trained on; Qwen3 read other data than ours */
  languages: model.id === 'own' ? MODELS.multilingual.languages : [],
  center: COLUMN_CENTER[i],
  rowY: ROW_Y[i],
  show: i === 0 || scene.since('qwen-arrives'),
  sourcePlace: sourcePlace(i),
  layout: partsLayout(i),
})))

const asSigns = computed(() => scene.since('prompt'))
const showsSource = computed(() => !scene.since('embeddings-taken'))
const strokeUp = (x: number, from: number, to: number) => `M${x} ${from}V${to}m-6 8l6 -8l6 8`

/* English scores */

const promptPlace = scene.keyframes({ 'own-model': PROMPT.beside, 'unrelated-scores': PROMPT.top })
const source = scene.keyframes<'correct' | 'unrelated'>({
  'own-model': 'correct',
  'unrelated-scores': 'unrelated',
  'own-correct': 'correct',
})
const models = computed<ComparedModel[]>(() => [
  { id: 'own', scores: english.frozen, reveal: scene.since('own-correct') ? 'correct' : 'unrelated' },
  { id: 'qwen', scores: english.qwen, reveal: scene.since('qwen-correct') ? 'correct' : 'unrelated' },
])
</script>

<template>
  <SceneStage>
    <!-- The camera stays in the cell, where cell and slide coordinates are equal -->
    <Filmstrip :done="3" :current="4" :focus="scene.since('own-model') ? 4 : null">
      <template #cell-4>
        <Fade :show="scene.since('own-model')" :duration="DURATION.base">
          <Fade v-for="column in columns" :key="column.id" :show="column.show">
            <!-- The complete model stays behind while a copy of its table moves out -->
            <Fade :show="showsSource">
              <ModelFigure
                v-bind="column.sourcePlace"
                :size="column.sourceSize"
                :table-color="column.color"
                :table-seed="column.tableSeed"
                :show-band="column.id === 'own'"
                :band-languages="column.languages"
                :trained-on="column.languages"
                :table-trained-on="column.languages"
                :band-to-table="column.id === 'own'"
                trained
              />
            </Fade>
            <Fade :show="showsSource && scene.since('own-model-aside')" :delay="400">
              <text class="t-heading middle" :x="column.center" :y="HEADING_Y">{{ column.source }}</text>
            </Fade>
            <Fade :show="!showsSource && !asSigns" :delay="400">
              <text class="t-heading middle" :x="column.center" :y="HEADING_Y">{{ column.name }}</text>
            </Fade>

            <g fill="none" stroke="var(--google-gray)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <Fade :show="scene.within('new-transformers', 'trained')">
                <path :d="`M${column.center} ${tableBottom + ARROW_GAP}V${TRANSFORMER_TOP - ARROW_GAP}m-6 -8l6 8l6 -8`" />
              </Fade>
              <Fade :show="scene.at('trained')">
                <path :d="strokeUp(column.center, BAND_Y - ARROW_GAP, transformerBottom + ARROW_GAP)" />
              </Fade>
            </g>
            <ModelParts
              :layout="column.layout"
              :languages="FOUR_LANGUAGES"
              :table-languages="column.languages"
              band-side="below"
              :as-sign="asSigns"
              :show-transformer="scene.since('new-transformers')"
              :show-band="scene.since('trained')"
              :trained="scene.since('trained')"
              :pinned="!showsSource"
              :table-color="column.color"
              :table-seed="column.tableSeed"
            />
            <Fade :show="asSigns" :delay="700" :duration="250">
              <ModelSign :x="SIGN_X" :y="column.rowY" :name="column.name" :embedding="column.embedding" />
            </Fade>
          </Fade>

          <EnglishComparison :models="models" :show="scene.since('unrelated-scores')" />
        </Fade>
      </template>
    </Filmstrip>

    <StageNote :show="asSigns">{{ scene.since('unrelated-scores') ? '例句為示意' : '示意' }}</StageNote>
    <template #html>
      <!-- Waits until the models have left its place -->
      <Fade as="div" :show="asSigns" :delay="650">
        <PromptExample
          v-bind="promptPlace"
          :show-demonstrations="!scene.since('unrelated-scores')"
          :source="source"
          :cursor="BOOK_INDEX"
        />
      </Fade>
    </template>
  </SceneStage>
</template>
