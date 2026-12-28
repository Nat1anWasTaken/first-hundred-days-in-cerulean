<script setup lang="ts">
import { computed } from 'vue'
import { createRandom } from '../geometry/random'
import { useStill } from './still'

/**
 * Shuffling as a point cloud: the characters trade places, the points stay.
 * Steps: 0 and 1 the original pairing, 2 「書」 and 「雨」 swap labels while
 * every point stays where it is, 3 belongs to the chart, 4 the labels fade
 * and only the cloud is left, in the same place. Same vector colours as the
 * shuffle slides before. Positions are illustrative.
 */
const props = defineProps<{ step: number }>()
const still = useStill()

const CLOUD = { x: 200, y: 168, rx: 160, ry: 104 }
const random = createRandom(11)
const cloud = Array.from({ length: 46 }, () => {
  const angle = random.next() * 2 * Math.PI
  const distance = Math.sqrt(random.next()) * 0.9
  return { x: CLOUD.x + Math.cos(angle) * distance * CLOUD.rx, y: CLOUD.y + Math.sin(angle) * distance * CLOUD.ry }
})

/** The three points the characters start on, coloured as on the earlier slides */
const POINTS = [
  { x: 120, y: 136, color: 'var(--vector-a)' },
  { x: 268, y: 206, color: 'var(--vector-b)' },
  { x: 236, y: 112, color: 'var(--google-muted)' },
]
const CHARACTERS = ['書', '雨', '貓']
/** `SWAPPED[i]` is the point character i sits on after shuffling */
const SWAPPED = [1, 0, 2]

const swapped = computed(() => props.step >= 2)
const LABEL = { dx: 12, dy: -12 }
const labelStyle = (i: number) => {
  const to = POINTS[swapped.value ? SWAPPED[i] : i]
  return {
    transform: `translate(${to.x + LABEL.dx}px, ${to.y + LABEL.dy}px)`,
    transition: still.value ? 'none' : 'transform 900ms var(--motion-ease)',
  }
}
</script>

<template>
  <svg class="dense-svg shuffle-cloud" viewBox="0 0 400 440" role="img" aria-label="Shuffle：「書」和「雨」交換標籤，向量的點都不動；標籤拿掉後，整群向量的位置沒變">
    <text class="muted" x="0" y="20">中文向量（示意）</text>

    <ellipse :cx="CLOUD.x" :cy="CLOUD.y" :rx="CLOUD.rx" :ry="CLOUD.ry" fill="var(--google-blue-soft)" stroke="var(--lang-zh)" />
    <circle v-for="(p, i) in cloud" :key="i" :cx="p.x" :cy="p.y" r="3" fill="var(--lang-zh)" opacity="0.4" />
    <circle v-for="(p, i) in POINTS" :key="`point-${i}`" :cx="p.x" :cy="p.y" r="7" :fill="p.color" stroke="white" stroke-width="2" />

    <Fade :show="step < 4">
      <g v-for="(character, i) in CHARACTERS" :key="character" :style="labelStyle(i)">
        <text class="character halo" x="0" y="0">{{ character }}</text>
      </g>
    </Fade>

    <Fade :show="step < 2">
      <text class="caption" x="0" y="320">原配對：每個字有自己的向量</text>
    </Fade>
    <Fade :show="step >= 2 && step < 4">
      <text class="caption" x="0" y="320">Shuffle：「書」和「雨」交換</text>
      <text class="note" x="0" y="348">標籤換了位置，點都不動</text>
    </Fade>
    <Fade :show="step >= 4">
      <text class="caption" x="0" y="320">整群向量的位置沒變</text>
      <text class="note" x="0" y="348">洗牌只換了配對</text>
    </Fade>
    <Fade :show="step >= 2">
      <g transform="translate(0 374)">
        <rect width="400" height="54" rx="8" fill="#fafbfc" stroke="var(--google-border)" />
        <text class="note strong" x="14" y="24">Frozen 和 Qwen3 兩張表都這樣洗牌</text>
        <text class="small muted" x="14" y="44">只在評測時打亂，不重練</text>
      </g>
    </Fade>
  </svg>
</template>

<style scoped>
.shuffle-cloud text {
  font-size: 16px;
}

.shuffle-cloud .character {
  font-size: 28px;
  font-weight: 600;
}

.shuffle-cloud .halo {
  paint-order: stroke;
  stroke: white;
  stroke-width: 4px;
  stroke-linejoin: round;
}

.shuffle-cloud .caption {
  font-size: 18px;
  font-weight: 600;
}

.shuffle-cloud .note {
  font-size: 16px;
}

.shuffle-cloud .small {
  font-size: 14px;
}
</style>
