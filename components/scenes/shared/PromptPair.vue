<script setup lang="ts">
import { computed } from 'vue'
import { BPB_UNIT } from '../../charts/layout'
import PromptExample from '../../geometry/PromptExample.vue'
import Fade from '../../stage/Fade.vue'

/**
 * The prompt, and the same prompt in its two conditions. HTML: use it in the
 * `html` slot. `line` leaves only the scored pair, below the first chart.
 */
export type PromptLayout = 'single' | 'columns' | 'line'
export type Source = 'correct' | 'unrelated' | 'none'

const props = withDefaults(defineProps<{
  layout: PromptLayout
  show?: boolean
  /** Chinese line of the first prompt; the second one always has the correct sentence */
  source?: Source
  showEnglish?: boolean
  cursor?: number
  showUnrelatedName?: boolean
  showCorrectName?: boolean
  showTitle?: boolean
}>(), { show: true, source: 'unrelated', showEnglish: true, cursor: -1 })

/** x = centre of the prompt, y = top edge (see PromptExample) */
const SINGLE = { x: 490, y: 76, scale: 1.2 }
const COLUMN = { y: 172, scale: 0.78 }
const LEFT_EDGE = { unrelated: 64, correct: 526 }
const PROMPT_WIDTH = 500
const column = (edge: number) => ({ ...COLUMN, x: edge + PROMPT_WIDTH * COLUMN.scale / 2 })
/** Lines the scored pair up with the scale of the chart */
const LINE = { x: 555, y: 192, scale: 0.9 }

const first = computed(() => ({ single: SINGLE, columns: column(LEFT_EDGE.unrelated), line: LINE }[props.layout]))
const second = computed(() => props.layout === 'single' ? SINGLE : column(LEFT_EDGE.correct))

const names = computed(() => [
  { text: '無關中文', x: LEFT_EDGE.unrelated, hollow: true, show: props.showUnrelatedName },
  { text: '正確原文', x: LEFT_EDGE.correct, hollow: false, show: props.showCorrectName },
])
</script>

<template>
  <div>
    <!-- Appears once the first prompt has made room, so the lines never overlap -->
    <Fade as="div" :show="show && layout === 'columns'" :delay="650">
      <PromptExample v-bind="second" :cursor="cursor" />
    </Fade>
    <PromptExample
      v-bind="first"
      :show="show"
      :show-demonstrations="layout !== 'line'"
      :source="source"
      :show-english="showEnglish"
      :cursor="cursor"
    />
    <Fade as="div" :show="showTitle" class="title t-heading">英文譯文的{{ BPB_UNIT }}</Fade>
    <Fade v-for="name in names" :key="name.text" as="div" :show="name.show">
      <div class="name t-heading" :style="{ left: `${name.x}px` }">
        <!-- Same marks as in the legend of the chart -->
        <span class="mark" :class="{ hollow: name.hollow }" />{{ name.text }}
      </div>
    </Fade>
  </div>
</template>

<style scoped>
.title,
.name {
  position: absolute;
  line-height: 32px;
}

.title {
  top: 40px;
  left: 64px;
}

.name {
  top: 116px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.mark {
  width: 15px;
  height: 15px;
  border: 2.5px solid var(--lang-en);
  border-radius: 50%;
  background: var(--lang-en);
}

.mark.hollow {
  background: white;
}
</style>
