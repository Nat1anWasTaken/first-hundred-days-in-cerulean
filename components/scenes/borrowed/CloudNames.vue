<script setup lang="ts">
import Fade from '../../stage/Fade.vue'

/** Names of the two groups in `PointClouds`, as long as they are apart */
defineProps<{ show?: boolean }>()

const NAMES = [
  { text: '中文', x: 270, y: 500, color: 'var(--lang-zh-dark)' },
  { text: '訓練語言', x: 650, y: 420, color: 'var(--google-muted)' },
]
</script>

<template>
  <Fade :show="show">
    <text v-for="name in NAMES" :key="name.text" class="t-body middle" :x="name.x" :y="name.y" :style="{ fill: name.color }">{{ name.text }}</text>
  </Fade>
</template>
