<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../../composables/motion'
import { useTween } from '../../../composables/useTween'
import { CONTINUATION_TEST } from '../../../data/experiments'
import { createRandom } from '../../geometry/random'
import Fade from '../../stage/Fade.vue'

/** The sampled continuations of one sentence, as abstract lines of text that fan out from the cursor */
const props = defineProps<{
  show: boolean
  /** The given half is gone: only the new text is left to be judged */
  judged: boolean
  /** Cursor position the lines start from */
  fromX: number
  fromY: number
}>()

const LINES = { x: 420, right: 850, y: 132, gap: 66, height: 11 }

/** The new text moves to the middle once it stands alone */
const JUDGED_SHIFT = -165
const shift = useTween(() => props.judged ? JUDGED_SHIFT : 0, { duration: DURATION.move, delay: 300 })

const lines = computed(() => {
  const random = createRandom(7)
  return Array.from({ length: CONTINUATION_TEST.samplesPerSentence }, (_, i) => {
    const words: { x: number, width: number }[] = []
    const end = LINES.right - random.next() * 90
    for (let x = LINES.x; x < end - 20;) {
      const width = Math.min(24 + random.next() * 56, end - x)
      words.push({ x, width })
      x += width + 9
    }
    return { y: LINES.y + i * LINES.gap, words }
  })
})
</script>

<template>
  <g :transform="`translate(${shift} 0)`">
    <Fade v-for="(line, i) in lines" :key="i" :show="show" :delay="600 + i * 160">
      <Fade :show="!judged">
        <path
          :d="`M${fromX + 8} ${fromY}C${fromX + 60} ${fromY} ${LINES.x - 70} ${line.y} ${LINES.x - 14} ${line.y}`"
          fill="none"
          stroke="var(--google-gray)"
          stroke-width="2"
        />
      </Fade>
      <rect
        v-for="word in line.words"
        :key="word.x"
        class="word"
        :class="{ judged }"
        :x="word.x"
        :y="line.y - LINES.height / 2"
        :width="word.width"
        :height="LINES.height"
        rx="4"
      />
      <Fade :show="judged" :delay="500 + i * 100">
        <text class="t-heading" :x="LINES.right + 24" :y="line.y" dominant-baseline="central">？</text>
      </Fade>
    </Fade>
  </g>
</template>

<style scoped>
.word {
  fill: var(--google-border);
  transition: fill var(--motion-fade) ease;
}

.word.judged {
  fill: var(--google-muted);
}
</style>
