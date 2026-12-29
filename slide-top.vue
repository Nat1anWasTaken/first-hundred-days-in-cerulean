<script setup lang="ts">
import { computed } from 'vue'
import { useSlideContext } from '@slidev/client'

const { $page, $frontmatter } = useSlideContext()

// The cover stays clean. Any other slide can opt out with `pageNumber: false`.
const visible = computed(() =>
  $frontmatter.layout !== 'cover' && $frontmatter.pageNumber !== false,
)
</script>

<template>
  <div v-if="visible" class="deck-page-number">
    {{ $page }}
  </div>
</template>

<style scoped>
.deck-page-number {
  position: absolute;
  right: 1.75rem;
  bottom: 1.1rem;
  color: var(--google-muted);
  font-family: var(--deck-font-sans);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  pointer-events: none;
}
</style>
