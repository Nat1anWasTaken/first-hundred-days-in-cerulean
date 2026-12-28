<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'
import { useStill } from './still'
import TweenArrow from './TweenArrow.vue'

/**
 * Training with fixed lengths. Steps: 0 「book」 and the circle of its initial
 * length, 1 the optimizer updates it and it leaves the circle, 2 it is scaled
 * back onto the circle along its new direction. Entering step 2 forwards on
 * screen, two more update-and-rescale rounds play by themselves; every other
 * way in (export, jump, stepping back) shows their end at once.
 * Step 3 belongs to the chart. Angles are illustrative.
 */
const props = defineProps<{ step: number }>()
const still = useStill()

const ORIGIN = { x: 40, y: 268 }
const RADIUS = 200
const point = (angle: number, length: number) => {
  const radians = angle * Math.PI / 180
  return [ORIGIN.x + Math.cos(radians) * length, ORIGIN.y - Math.sin(radians) * length] as const
}

const START = 40
const OUTSIDE = 250
interface Pose { angle: number, length: number }
/** The update of step 1, then the rounds of step 2; each pair is update, rescale */
const UPDATE: Pose = { angle: 33, length: OUTSIDE }
const ROUNDS: Pose[] = [
  { angle: 33, length: RADIUS },
  { angle: 27, length: OUTSIDE - 10 },
  { angle: 27, length: RADIUS },
  { angle: 21, length: OUTSIDE - 20 },
  { angle: 21, length: RADIUS },
]
const REST = ROUNDS.at(-1)!
const BEAT = 1000

const restPose = (step: number): Pose => step === 0 ? { angle: START, length: RADIUS } : step === 1 ? UPDATE : REST

const pose = ref<Pose>(restPose(props.step))
let timers: ReturnType<typeof setTimeout>[] = []
const stop = () => {
  timers.forEach(clearTimeout)
  timers = []
}

watch(() => props.step, (to, from) => {
  stop()
  if (to === 2 && from === 1 && !still.value) {
    ROUNDS.forEach((next, i) => timers.push(setTimeout(() => pose.value = next, i * BEAT)))
    return
  }
  pose.value = restPose(to)
})
watch(still, (isStill) => {
  if (isStill) {
    stop()
    pose.value = restPose(props.step)
  }
})
onUnmounted(stop)

/** Is the arrow off the circle right now? */
const outside = computed(() => pose.value.length > RADIUS)
const duration = 700

const LABEL_OFFSET = [8, 22] as const
const labelStyle = computed(() => {
  const [x, y] = point(pose.value.angle, pose.value.length)
  return {
    transform: `translate(${x + LABEL_OFFSET[0]}px, ${y + LABEL_OFFSET[1]}px)`,
    transition: still.value ? 'none' : `transform ${duration}ms var(--motion-ease)`,
  }
})

/** The circle of the initial length, as an arc over the drawn quarter */
const arcFrom = point(-4, RADIUS)
const arcTo = point(78, RADIUS)
const CIRCLE = `M${arcFrom[0]} ${arcFrom[1]}A${RADIUS} ${RADIUS} 0 0 0 ${arcTo[0]} ${arcTo[1]}`
const circleLabel = point(74, RADIUS + 14)
</script>

<template>
  <svg class="dense-svg fixed-length" viewBox="0 0 400 452" role="img" aria-label="固定長度訓練：optimizer 更新 book 後，把它沿新方向縮回初始長度的圓上，只讓方向改變">
    <text class="muted" x="0" y="20">向量空間（示意）</text>

    <path :d="CIRCLE" fill="none" stroke="var(--google-gray)" stroke-width="1.5" stroke-dasharray="5 4" />
    <text class="small muted" :x="circleLabel[0]" :y="circleLabel[1]">初始長度</text>

    <!-- Where 「book」 started -->
    <Fade :show="step >= 1">
      <TweenArrow :origin="ORIGIN" :angle="START" :length="RADIUS" color="var(--lang-en)" :width="2" dashed :opacity="0.4" still />
    </Fade>
    <TweenArrow :origin="ORIGIN" :angle="pose.angle" :length="pose.length" color="var(--lang-en)" :duration="duration" :still="still" />
    <g :style="labelStyle">
      <text class="vector" x="0" y="0" :style="{ fill: 'var(--lang-en-dark)' }">book</text>
    </g>

    <Fade :show="step === 0">
      <text class="caption" x="0" y="314">設定同解凍有遮罩，從頭重練</text>
      <text class="note" x="0" y="342">虛線：book 一開始的長度</text>
    </Fade>
    <Fade :show="step >= 1">
      <text class="note" x="0" y="314" :class="{ active: outside }">① optimizer 正常更新：轉向，也變長</text>
    </Fade>
    <Fade :show="step >= 2">
      <text class="note" x="0" y="342" :class="{ active: !outside }">② 沿新方向縮回初始長度</text>
      <g transform="translate(0 362)">
        <rect width="400" height="54" rx="8" fill="#fafbfc" stroke="var(--google-border)" />
        <text class="note strong" x="14" y="24">每一步都這樣做：只有方向會變</text>
        <text class="small muted" x="14" y="44">每個向量維持各自的初始長度</text>
      </g>
    </Fade>
  </svg>
</template>

<style scoped>
.fixed-length text {
  font-size: 16px;
}

.fixed-length .vector {
  font-size: 22px;
  font-weight: 600;
}

.fixed-length .caption {
  font-size: 18px;
  font-weight: 600;
}

.fixed-length .note {
  fill: var(--google-muted);
  font-size: 17px;
  transition: fill 300ms ease;
}

.fixed-length .note.active,
.fixed-length .note.strong,
.fixed-length .caption + .note {
  fill: var(--google-ink);
  font-weight: 600;
}

.fixed-length .small {
  font-size: 13px;
}
</style>
