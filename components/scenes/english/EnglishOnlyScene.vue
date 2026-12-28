<script setup lang="ts">
import type { ComparedModel } from '../shared/EnglishComparison.vue'
import type { PartsLayout } from '../shared/englishLayout'
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useScene } from '../../../composables/useScene'
import { english } from '../../../data/geometry'
import { ENGLISH_ONLY, FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import { FILM_PICTURES } from '../../geometry/filmstrip'
import Filmstrip from '../../geometry/Filmstrip.vue'
import { FIGURE } from '../../geometry/modelFigure'
import ModelLabel from '../../geometry/ModelLabel.vue'
import PromptExample from '../../geometry/PromptExample.vue'
import Fade from '../../stage/Fade.vue'
import SceneStage from '../../stage/SceneStage.vue'
import StageNote from '../../stage/StageNote.vue'
import EnglishComparison from '../shared/EnglishComparison.vue'
import { PROMPT, ROW_Y, SIGN_X, signLayout } from '../shared/englishLayout'
import { SCAN_PACE, scanTimes } from '../shared/promptScan'
import ModelParts from '../shared/ModelParts.vue'

/** ③ The third cell opens. Same embedding, same amount of data, but the Transformer only reads English */
const STEPS = [
  'filmstrip', // prelude: last picture of FilmTwoScene
  'four-language-model', // equals <OpeningPicture :part="3" />
  'english-data',
  'retrain',
  'prompt',
  'scan',
  'swap-and-rescan',
  'unrelated-score',
  'correct-score',
  'four-language-scores',
  'seed-43',
  'two-bands', // equals <FilmPicture :part="3" />
  'overview', // postlude: ToBorrowedScene, where stepping back starts from
] as const

const props = defineProps<{ from?: string, to?: string }>()
const scene = useScene(STEPS, props)

const focus = scene.keyframes<3 | null>({ 'filmstrip': null, 'four-language-model': 3, 'overview': null })
/** Changes while the cell fills the slide and no other one is visible */
const strip = computed(() => scene.since('two-bands') ? { done: 3, current: 4 as const } : { done: 2, current: 3 as const })

/* Models: four languages above, English only below, one table for both */

const { bands: FILM } = FILM_PICTURES
const FILM_TABLE = { x: FILM.tableX, y: FILM.tableY, width: FILM.tableSize, height: FILM.tableSize, pin: 48 }
/** How far the first model moves aside, and how far below it the second one is */
const SPLIT = { x: 150, y: 246 }

const single: PartsLayout = {
  table: { x: FIGURE.table.x, y: FIGURE.table.y, width: FIGURE.table.width, height: FIGURE.table.height, pin: 32 },
  transformer: { x: 0, y: 0, scale: 1 },
  band: FIGURE.band,
}
const split = (dy: number): PartsLayout => ({
  table: FILM_TABLE,
  transformer: { x: SPLIT.x, y: dy, scale: 1 },
  band: { ...FIGURE.band, x: FIGURE.band.x + SPLIT.x, y: FIGURE.band.y + dy },
})
const film = (dy: number, bandY: number): PartsLayout => ({
  ...split(dy),
  band: { x: FILM.x, y: bandY, width: FILM.width, height: FILM.height },
})

const upper = scene.keyframes<PartsLayout>({
  'four-language-model': single,
  'english-data': split(0),
  'prompt': signLayout(SIGN_X, ROW_Y[0]),
  'two-bands': film(0, FILM.fourY),
})
const lower = scene.keyframes<PartsLayout>({
  'four-language-model': { ...split(SPLIT.y), table: single.table },
  'english-data': split(SPLIT.y),
  'prompt': signLayout(SIGN_X, ROW_Y[1]),
  'two-bands': film(SPLIT.y, FILM.englishY),
})
const asSigns = computed(() => scene.within('prompt', 'seed-43'))
const showsTransformers = computed(() => !scene.since('two-bands'))
const lowerTrained = scene.beats('retrain', [900])

/** Lines from the shared table: right end x, y of the upper and of the lower one */
const TRANSFORMER_Y = FIGURE.transformer.y + FIGURE.transformer.height / 2
const lines = scene.tween({
  'four-language-model': [FIGURE.transformer.x + SPLIT.x, TRANSFORMER_Y, TRANSFORMER_Y + SPLIT.y],
  'two-bands': [FILM.x, FILM.fourY + FILM.height / 2, FILM.englishY + FILM.height / 2],
}, { duration: DURATION.move })
const linePath = (y: number) => {
  const [x] = lines.value
  const startY = FILM_TABLE.y + FILM_TABLE.height / 2
  return `M${FILM_TABLE.x + FILM_TABLE.width} ${startY}C${x - 50} ${startY} ${x - 60} ${y} ${x - 12} ${y}`
}

/* Prompt */

const scanned = scene.beats('scan', scanTimes(200, SCAN_PACE.englishOnly))
const rescanned = scene.beats('swap-and-rescan', scanTimes(900, SCAN_PACE.englishOnly))
/** Stays on "book" while the source is swapped, then starts over */
const cursor = computed(() => (rescanned.value || scanned.value) - 1)
const promptPlace = scene.keyframes({ 'four-language-model': PROMPT.beside, 'unrelated-score': PROMPT.top })
const source = scene.keyframes<'correct' | 'unrelated'>({
  'four-language-model': 'correct',
  'swap-and-rescan': 'unrelated',
  'correct-score': 'correct',
})

/* Scores: the English-only row is told first */

const isSeed43 = computed(() => scene.since('seed-43'))
const models = computed<ComparedModel[]>(() => [
  {
    id: 'four',
    scores: isSeed43.value ? english.frozenSeed43 : english.frozen,
    reveal: scene.since('four-language-scores') ? 'correct' : 'nothing',
  },
  {
    id: 'english',
    scores: isSeed43.value ? english.englishOnlySeed43 : english.englishOnly,
    reveal: scene.since('correct-score') ? 'correct' : 'unrelated',
  },
])
</script>

<template>
  <SceneStage>
    <!-- The camera stays in the cell, where cell and slide coordinates are equal -->
    <Filmstrip v-bind="strip" :focus="focus">
      <template #cell-3>
        <Fade :show="scene.since('four-language-model')" :duration="DURATION.base">
          <g fill="none" stroke="var(--google-gray)" stroke-width="4">
            <Fade :show="scene.since('english-data') && !asSigns" :dim="scene.within('english-data', 'retrain')" :delay="700">
              <path :d="linePath(lines[1])" />
            </Fade>
            <Fade :show="scene.since('retrain') && !asSigns" :delay="scene.since('two-bands') ? 700 : 0">
              <path :d="linePath(lines[2])" />
            </Fade>
          </g>
          <Fade :dim="scene.within('english-data', 'retrain')" :dim-to="0.3">
            <ModelParts
              :layout="upper"
              :languages="FOUR_LANGUAGES"
              :as-sign="asSigns"
              :show-transformer="showsTransformers"
              :show-amount="showsTransformers"
              :lock-chinese="showsTransformers"
              :square-table="scene.since('english-data')"
            />
          </Fade>
          <!-- Its table lies exactly on the other one until both turn into signs -->
          <ModelParts
            :layout="lower"
            :languages="ENGLISH_ONLY"
            :table-languages="MODELS.multilingual.languages"
            :show-table-band="!scene.since('two-bands')"
            :as-sign="asSigns"
            :show-band="scene.since('english-data')"
            :band-delay="650"
            :show-transformer="scene.since('retrain') && showsTransformers"
            :show-amount="showsTransformers"
            :lock-chinese="showsTransformers"
            :trained="lowerTrained > 0"
            :square-table="scene.since('english-data')"
          />
          <Fade :show="!scene.since('english-data')" :duration="250">
            <text class="t-label muted middle" x="490" :y="FIGURE.table.y + FIGURE.table.height + FIGURE.tableLabel.belowBand">Embedding</text>
          </Fade>
          <Fade :show="scene.within('english-data', 'retrain')" :delay="700">
            <text class="t-label muted middle" :x="FILM_TABLE.x + FILM_TABLE.width / 2" :y="FILM_TABLE.y + FILM_TABLE.height + 42">Embedding</text>
          </Fade>

          <Fade :show="asSigns" :delay="700" :duration="250">
            <ModelLabel :transform="`translate(${SIGN_X} ${ROW_Y[0]})`" model="frozen" name="英、西、德、俄" note="固定同一張 Embedding" />
            <ModelLabel :transform="`translate(${SIGN_X} ${ROW_Y[1]})`" model="englishOnly" />
          </Fade>

          <EnglishComparison :models="models" :seed="isSeed43 ? 43 : 42" :show="scene.within('unrelated-score', 'seed-43')" />
        </Fade>
      </template>
    </Filmstrip>

    <StageNote :show="asSigns">{{ scene.since('unrelated-score') ? '例句為示意' : '示意' }}</StageNote>
    <template #html>
      <!-- Waits until the models have left its place -->
      <Fade as="div" :show="asSigns" :delay="650">
        <PromptExample
          v-bind="promptPlace"
          :show-demonstrations="!scene.since('unrelated-score')"
          :source="source"
          :cursor="cursor"
        />
      </Fade>
    </template>
  </SceneStage>
</template>
