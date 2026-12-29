<script setup lang="ts">
/** What part of the talk an introductory slide is, in the top right corner, where `ModelBadge` sits later on. */
defineProps<{ label: string }>()
</script>

<template>
  <div class="section-label">
    {{ label }}
  </div>
</template>

<style scoped>
.section-label {
  position: absolute;
  top: 1.85rem;
  right: 3rem;
  color: var(--google-blue-dark);
  font-size: 18px;
  font-weight: 600;
  line-height: 33.6px; /* That of a dense slide's title */
}
</style>
