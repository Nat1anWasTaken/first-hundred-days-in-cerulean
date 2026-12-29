<script setup lang="ts">
import type { LanguageId } from '../../data/languages'
import { computed } from 'vue'
import { LANGUAGES, languageSegments } from '../../data/languages'
import PinMark from '../geometry/PinMark.vue'
import Fade from '../stage/Fade.vue'

/**
 * The model figure of the original "Seen Through Geometry" talk: reading through
 * the embedding, the Transformer body, and at the other end either the same matrix again
 * (tied) or a task. Frozen parts get a dashed outline and a lock.
 */
const props = withDefaults(defineProps<{
  input?: string
  inputLanguage?: LanguageId
  /** Languages whose rows are in the embedding */
  tableLanguages: LanguageId[]
  /** Languages the Transformer has read */
  trainedOn: LanguageId[]
  /** Below the embedding on the left, and below the Transformer */
  tableNote?: string
  bodyNote?: string
  frozen?: boolean
  /** The Transformer is kept as it is, with the same outline and lock */
  bodyFrozen?: boolean
  /** Above the Transformer: with the locks, or always when there are tasks */
  bodyTag?: string
  /** Arc between the two ends */
  showTie?: boolean
  /** Replaces the output end by the tasks the model was tested on */
  tasks?: string[]
}>(), {
  input: '書',
  inputLanguage: 'zh',
  tableNote: '讀入',
  bodyNote: 'Transformer 主體',
  frozen: false,
  bodyFrozen: false,
  showTie: false,
})

const TABLE = { y: 82, width: 70, height: 150 }
const IN_X = 150
const OUT_X = 618
const BODY = { x: 268, width: 298 }

const bands = computed(() => {
  const height = TABLE.height / props.tableLanguages.length
  return props.tableLanguages.map((id, i) => ({ id, ...LANGUAGES[id], y: TABLE.y + i * height, height }))
})
const strip = computed(() => languageSegments(props.trainedOn, BODY.width))
const ends = computed(() => props.tasks ? [IN_X] : [IN_X, OUT_X])
</script>

<template>
  <svg class="tied-model" :viewBox="tasks ? '0 44 820 226' : '0 0 820 300'" role="img" aria-label="Embedding、Transformer 主體與輸出端">
    <rect x="20" y="135" width="92" height="44" rx="10" class="token" />
    <text x="66" y="165" class="token-text" :style="{ fill: `var(--lang-${inputLanguage}-dark, var(--lang-${inputLanguage}))` }">{{ input }}</text>
    <g class="flow">
      <path d="M116 157H143m-7 -6l7 6l-7 6" />
      <path d="M226 157H259m-7 -6l7 6l-7 6" />
      <path d="M574 157H609m-7 -6l7 6l-7 6" />
      <path v-if="!tasks" d="M694 157H719m-7 -6l7 6l-7 6" />
    </g>

    <g v-for="x in ends" :key="x">
      <g v-for="band in bands" :key="band.id">
        <rect :x="x" :y="band.y" :width="TABLE.width" :height="band.height" :style="{ fill: band.color }" opacity="0.85" />
        <text :x="x + TABLE.width / 2" :y="band.y + band.height / 2" dominant-baseline="central" class="band-text" :class="{ dark: band.id === 'es' }">{{ band.short }}</text>
      </g>
      <rect :x="x" :y="TABLE.y" :width="TABLE.width" :height="TABLE.height" rx="4" class="frame" :class="{ frozen }" />
      <text :x="x + TABLE.width / 2" y="60" class="name">Embedding</text>
      <text :x="x + TABLE.width / 2" y="258" class="note">{{ x === IN_X ? tableNote : '寫出' }}</text>
      <Fade :show="frozen">
        <PinMark :x="x" :y="TABLE.y" :size="28" />
        <text v-if="!tasks" :x="x + TABLE.width / 2" y="282" class="note strong">凍結</text>
      </Fade>
    </g>

    <rect :x="BODY.x" y="92" :width="BODY.width" height="120" rx="10" class="body-frame" :class="{ frozen: bodyFrozen }" />
    <rect v-for="i in 7" :key="i" :x="BODY.x + 10 + (i - 1) * 41" y="102" width="32" height="100" rx="6" class="layer" />
    <rect v-for="segment in strip" :key="segment.id" :data-morph="`train-${segment.id}`" :x="BODY.x + segment.x" y="218" :width="segment.width" height="9" :style="{ fill: segment.color }" />
    <text :x="BODY.x + BODY.width / 2" y="258" class="note">{{ bodyNote }}</text>
    <Fade :show="bodyFrozen">
      <PinMark :x="BODY.x" :y="92" :size="28" />
    </Fade>
    <Fade v-if="bodyTag" :show="frozen || !!tasks">
      <text :x="BODY.x + BODY.width / 2" y="80" class="note strong">{{ bodyTag }}</text>
    </Fade>

    <template v-if="tasks">
      <rect x="618" y="112" width="130" height="90" rx="10" class="token" />
      <text v-for="(task, i) in tasks" :key="task" x="683" :y="157 + (i - (tasks.length - 1) / 2) * 34" dominant-baseline="central" class="task">{{ task }}</text>
    </template>
    <template v-else>
      <rect x="724" y="135" width="92" height="44" rx="10" class="token" />
      <text x="770" y="157" dominant-baseline="central" class="next">下一個字</text>
    </template>

    <Fade v-if="!tasks" :show="showTie">
      <path d="M185 38C185 4 653 4 653 38" class="tie" />
      <rect x="329" y="0" width="180" height="30" rx="15" class="tie-pill" />
      <text x="419" y="15" dominant-baseline="central" class="tie-text">同一個矩陣（tied）</text>
    </Fade>
  </svg>
</template>

<style scoped>
.tied-model { overflow: visible; }
.tied-model text { fill: var(--google-ink); font-family: var(--deck-font-sans); text-anchor: middle; }
.tied-model .token { fill: white; stroke: var(--google-gray); stroke-width: 1.5; }
.tied-model .token-text { font-size: 24px; font-weight: 600; }
.tied-model .next { font-size: 17px; }
.tied-model .task { font-size: 20px; }
.tied-model .flow { fill: none; stroke: var(--google-gray); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.tied-model .band-text { fill: white; font-size: 16px; font-weight: 600; }
.tied-model .band-text.dark { fill: var(--google-ink); }
.tied-model .frame { fill: none; stroke: var(--google-ink); stroke-width: 2; }
.tied-model .frame.frozen { stroke-width: 3; stroke-dasharray: 7 5; }
.tied-model .name { font-size: 18px; font-weight: 600; }
.tied-model .note { fill: var(--google-muted); font-size: 18px; }
.tied-model .note.strong { fill: var(--google-ink); font-weight: 600; }
.tied-model .body-frame { fill: none; stroke: var(--google-ink); stroke-width: 2; }
.tied-model .body-frame.frozen { stroke-width: 3; stroke-dasharray: 7 5; }
.tied-model .layer { fill: var(--google-surface); stroke: var(--google-gray); stroke-width: 1.5; }
.tied-model .tie { fill: none; stroke: var(--google-ink); stroke-width: 2.5; stroke-dasharray: 6 5; }
.tied-model .tie-pill { fill: var(--google-ink); }
.tied-model .tie-text { fill: white; font-size: 16px; font-weight: 600; }
</style>
