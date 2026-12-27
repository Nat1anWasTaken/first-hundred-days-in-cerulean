<script setup lang="ts">
import { computed } from 'vue'
import { DURATION } from '../../composables/motion'
import { useTween } from '../../composables/useTween'
import { DEMONSTRATIONS, ENGLISH_WORDS, SCORED } from '../../data/prompts'

/**
 * The prompt exactly as the model sees it: three demonstrations and the scored
 * pair. HTML, use it in the `html` slot of `SceneStage`. Only the last Chinese
 * line is ever replaced; the cursor marks the English word being scored.
 */
const props = withDefaults(defineProps<{
  /** Centre of the top edge */
  x?: number
  y?: number
  scale?: number
  show?: boolean
  showDemonstrations?: boolean
  source?: 'correct' | 'unrelated' | 'none'
  showEnglish?: boolean
  /** Index in ENGLISH_WORDS; −1 = nothing scored yet */
  cursor?: number
}>(), {
  x: 490,
  y: 72,
  scale: 1,
  show: true,
  showDemonstrations: true,
  source: 'correct',
  showEnglish: true,
  cursor: -1,
})

const placement = useTween(() => [props.x, props.y, props.scale], { duration: DURATION.move })
const style = computed(() => ({
  transform: `translate(${placement.value[0]}px, ${placement.value[1]}px) scale(${placement.value[2]}) translateX(-50%)`,
  opacity: props.show ? 1 : 0,
}))

/** The full stop belongs to the preceding word on screen */
const spaced = (i: number) => i > 0 && ENGLISH_WORDS[i] !== '.'
</script>

<template>
  <div class="prompt" :style="style">
    <div class="demonstrations" :style="{ opacity: showDemonstrations ? 0.42 : 0 }">
      <div v-for="pair in DEMONSTRATIONS" :key="pair.zh" class="pair">
        <div>{{ pair.zh }}</div>
        <div>{{ pair.en }}</div>
      </div>
    </div>
    <div class="pair scored">
      <div class="source">
        <span :class="{ shown: source === 'correct' }">{{ SCORED.correct }}</span>
        <span :class="{ shown: source === 'unrelated' }">{{ SCORED.unrelated }}</span>
      </div>
      <div class="english" :style="{ opacity: showEnglish ? 1 : 0 }">
        <template v-for="(word, i) in ENGLISH_WORDS" :key="i">{{ spaced(i) ? ' ' : '' }}<span class="word" :class="{ known: i < cursor, current: i === cursor }">{{ word }}</span></template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.prompt {
  position: absolute;
  top: 0;
  left: 0;
  width: 500px;
  font-size: 22px;
  line-height: 32px;
  transform-origin: 0 0;
  transition: opacity var(--motion-fade) ease;
}

.demonstrations,
.source span,
.english {
  transition: opacity var(--motion-fade) ease;
}

.pair {
  margin-bottom: 20px;
}

.scored .source {
  position: relative;
  height: 32px;
  font-weight: 600;
}

.source span {
  position: absolute;
  left: 0;
  opacity: 0;
}

.source .shown {
  opacity: 1;
}

.english {
  white-space: nowrap;
}

.word {
  padding: 2px 1px;
  border-radius: 5px;
  color: #bdc1c6;
  transition: color 200ms ease, background-color 200ms ease, box-shadow 200ms ease;
}

/* The full stop sits directly on the last word */
.word:last-child {
  padding-left: 0;
  transition: margin-left 200ms ease, color 200ms ease;
}

/* … and makes way for the highlight of that word */
.word.current + .word:last-child {
  margin-left: 4px;
}

.word.known {
  color: var(--google-ink);
}

.word.current {
  background: var(--lang-en);
  /* The inset part closes the hairline between background and shadow */
  box-shadow: 0 0 0 2px var(--lang-en), inset 0 0 0 2px var(--lang-en);
  color: white;
}
</style>
