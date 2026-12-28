<script setup lang="ts">
import { computed } from 'vue'
import { createRandom } from '../geometry/random'
import { useStill } from './still'

/**
 * Mean-centering as a move of the whole Chinese cloud. Steps: 0 the Chinese
 * cloud and the cloud of the four training languages, 1 the centre of each
 * (frequency weighted), 2 every Chinese vector moves by the same offset until
 * both centres coincide, so 「書」 and 「雨」 keep their distance, 3 belongs to
 * the chart, 4 where 「書」 sits next to book has changed, 5 belongs to the
 * chart. Positions are illustrative; no single distance is measured here.
 */
const props = defineProps<{ step: number }>()
const still = useStill()

const TRAIN = { x: 262, y: 120, rx: 116, ry: 74 }
const ZH = { x: 118, y: 238, rx: 84, ry: 52 }
const OFFSET = { x: TRAIN.x - ZH.x, y: TRAIN.y - ZH.y }

const random = createRandom(5)
const cloud = (area: typeof ZH, count: number) => Array.from({ length: count }, () => {
  const angle = random.next() * 2 * Math.PI
  const distance = Math.sqrt(random.next()) * 0.88
  return { x: Math.cos(angle) * distance * area.rx, y: Math.sin(angle) * distance * area.ry }
})
const TRAIN_COLORS = ['var(--lang-en)', 'var(--lang-es)', 'var(--lang-de)', 'var(--lang-ru)']
const training = cloud(TRAIN, 52).map((p, i) => ({ x: TRAIN.x + p.x, y: TRAIN.y + p.y, color: TRAIN_COLORS[i % TRAIN_COLORS.length] }))
const chinese = cloud(ZH, 34)

/** Relative to the centre of the Chinese cloud */
const SHU = { x: 30, y: -22 }
const YU = { x: -36, y: 18 }
const BOOK = { x: 158, y: 118 }

const moved = computed(() => props.step >= 2)
const groupStyle = computed(() => ({
  transform: moved.value ? `translate(${OFFSET.x}px, ${OFFSET.y}px)` : 'none',
  transition: still.value ? 'none' : 'transform 1200ms var(--motion-ease)',
}))
const shuAt = (after: boolean) => ({ x: ZH.x + SHU.x + (after ? OFFSET.x : 0), y: ZH.y + SHU.y + (after ? OFFSET.y : 0) })
const shuBefore = shuAt(false)
const shuAfter = shuAt(true)
</script>

<template>
  <svg class="dense-svg centering-motion" viewBox="0 0 400 440" role="img" aria-label="Mean-Centering：把整群中文向量平移到訓練四語的中心：中文內部的距離不變，但「書」和 book 的相對位置改變">
    <text class="muted" x="0" y="20">向量空間（示意）</text>

    <!-- The four training languages -->
    <ellipse :cx="TRAIN.x" :cy="TRAIN.y" :rx="TRAIN.rx" :ry="TRAIN.ry" fill="var(--google-surface)" stroke="var(--google-border)" />
    <circle v-for="(p, i) in training" :key="i" :cx="p.x" :cy="p.y" r="2.6" :fill="p.color" opacity="0.55" />
    <text class="group middle" :x="TRAIN.x" :y="TRAIN.y - TRAIN.ry - 8">訓練四語</text>

    <!-- Where the Chinese cloud was -->
    <Fade :show="step >= 2">
      <ellipse :cx="ZH.x" :cy="ZH.y" :rx="ZH.rx" :ry="ZH.ry" fill="none" stroke="var(--lang-zh)" stroke-dasharray="4 4" opacity="0.5" />
      <path :d="`M${ZH.x} ${ZH.y}L${TRAIN.x - 8} ${TRAIN.y + 8}`" fill="none" stroke="var(--lang-zh-dark)" stroke-width="2" stroke-dasharray="5 4" opacity="0.6" />
    </Fade>

    <!-- The Chinese cloud, moved as one -->
    <g :style="groupStyle">
      <ellipse :cx="ZH.x" :cy="ZH.y" :rx="ZH.rx" :ry="ZH.ry" fill="var(--google-blue-soft)" fill-opacity="0.75" stroke="var(--lang-zh)" />
      <circle v-for="(p, i) in chinese" :key="i" :cx="ZH.x + p.x" :cy="ZH.y + p.y" r="2.6" fill="var(--lang-zh)" opacity="0.45" />
      <line :x1="ZH.x + SHU.x" :y1="ZH.y + SHU.y" :x2="ZH.x + YU.x" :y2="ZH.y + YU.y" stroke="var(--lang-zh-dark)" stroke-width="2" />
      <circle :cx="ZH.x + SHU.x" :cy="ZH.y + SHU.y" r="6" fill="var(--vector-a)" stroke="white" stroke-width="2" />
      <circle :cx="ZH.x + YU.x" :cy="ZH.y + YU.y" r="6" fill="var(--vector-b)" stroke="white" stroke-width="2" />
      <text class="word halo" :x="ZH.x + SHU.x + 10" :y="ZH.y + SHU.y - 4">書</text>
      <text class="word halo end" :x="ZH.x + YU.x - 9" :y="ZH.y + YU.y + 8">雨</text>
      <Fade :show="step >= 1">
        <circle :cx="ZH.x" :cy="ZH.y" r="5" fill="var(--lang-zh-dark)" />
      </Fade>
      <Fade :show="step === 1">
        <text class="center halo" :x="ZH.x + 10" :y="ZH.y + 24" :style="{ fill: 'var(--lang-zh-dark)' }">中文中心</text>
      </Fade>
      <Fade :show="step < 2">
        <text class="group middle" :x="ZH.x" :y="ZH.y + ZH.ry + 20">中文</text>
      </Fade>
    </g>

    <!-- 「書」 next to book, before and after the move -->
    <Fade :show="step >= 4">
      <line :x1="BOOK.x" :y1="BOOK.y" :x2="shuBefore.x" :y2="shuBefore.y" stroke="var(--google-gray)" stroke-width="2" stroke-dasharray="4 4" />
      <circle :cx="shuBefore.x" :cy="shuBefore.y" r="5" fill="white" stroke="var(--lang-zh)" stroke-width="2" />
      <line :x1="BOOK.x" :y1="BOOK.y" :x2="shuAfter.x" :y2="shuAfter.y" stroke="var(--google-red)" stroke-width="3" />
    </Fade>

    <Fade :show="step >= 1">
      <path :d="`M${TRAIN.x - 7} ${TRAIN.y - 7}l14 14m0 -14l-14 14`" stroke="var(--google-ink)" stroke-width="3" />
      <text class="center halo" :x="TRAIN.x + 12" :y="TRAIN.y + 24">訓練中心</text>
    </Fade>

    <!-- book stays on top of the moved Chinese cloud -->
    <circle :cx="BOOK.x" :cy="BOOK.y" r="6" fill="var(--lang-en)" stroke="white" stroke-width="2" />
    <text class="word halo end" :x="BOOK.x - 9" :y="BOOK.y + 6" :style="{ fill: 'var(--lang-en-dark)' }">book</text>

    <!-- One caption per step -->
    <Fade :show="step === 0">
      <text class="caption" x="0" y="350">恢復原配對</text>
      <text class="note" x="0" y="376">中文向量和訓練語言各在一處</text>
    </Fade>
    <Fade :show="step === 1">
      <text class="caption" x="0" y="350">先找出兩群的中心</text>
      <text class="note" x="0" y="376">依詞頻加權平均</text>
    </Fade>
    <Fade :show="step >= 2 && step < 4">
      <text class="caption" x="0" y="350">Mean-Centering：整群平移</text>
      <text class="note" x="0" y="376">每個字移動同一段，「書」和「雨」距離不變</text>
    </Fade>
    <Fade :show="step >= 4">
      <text class="caption" x="0" y="350">「書」和 book 的相對位置也變了</text>
      <text class="note" x="0" y="376"><tspan :style="{ fill: 'var(--google-red)' }">紅線</tspan>平移後 · 灰虛線平移前（位置示意）</text>
    </Fade>
    <Fade :show="step >= 2">
      <text class="small muted" x="0" y="404">評測時讀、寫兩端都套用，不重練</text>
    </Fade>
  </svg>
</template>

<style scoped>
.centering-motion text {
  font-size: 16px;
}

.centering-motion .group {
  fill: var(--google-muted);
  font-size: 15px;
  font-weight: 600;
}

.centering-motion .word {
  font-size: 20px;
  font-weight: 600;
}

.centering-motion .center {
  font-size: 14px;
  font-weight: 600;
}

.centering-motion .halo {
  paint-order: stroke;
  stroke: white;
  stroke-width: 4px;
  stroke-linejoin: round;
}

.centering-motion .caption {
  font-size: 18px;
  font-weight: 600;
}

.centering-motion .note {
  font-size: 16px;
}

.centering-motion .small {
  font-size: 14px;
}
</style>
