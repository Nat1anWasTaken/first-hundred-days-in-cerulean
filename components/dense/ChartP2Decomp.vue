<script setup lang="ts">
import { fakeFrenchFull } from '../../data/geometry'

/** Direction-only minus Frozen on Fake-French, over the full vocabulary */
const { language, withinLanguage, total } = fakeFrenchFull.difference
const items = [
  { label: '選語言誤差', value: language, color: 'var(--google-green-dark)' },
  { label: '詞內選字誤差', value: withinLanguage, color: 'var(--google-red)' },
  { label: '完整詞表淨差', value: total, color: 'var(--google-ink)', bold: true },
]
</script>

<template>
  <DecompBar title="Direction-only − Frozen（BPB）" :items="items" :domain="[-0.85, 0.85]" />
</template>
