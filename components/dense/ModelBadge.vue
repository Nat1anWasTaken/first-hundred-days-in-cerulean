<script setup lang="ts">
/** Which model a dense slide is about, in the top right corner. Only Frozen so far. */
defineProps<{
  /** Change made to the model during evaluation, without retraining */
  variant?: string
}>()
</script>

<template>
  <div class="model-badge">
    <div class="name"><template v-if="variant">{{ variant }}<span class="on">{{ ' on ' }}</span></template>Frozen</div>
    <div class="note">詞表凍結版</div>
  </div>
</template>

<style scoped>
.model-badge {
  position: absolute;
  top: 1.6rem;
  right: 3rem;
  text-align: right;
}

.name {
  color: var(--google-ink);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
}

.on {
  color: var(--google-muted);
  font-weight: 400;
  white-space: pre;
}

.note {
  color: var(--google-muted);
  font-size: 14px;
  line-height: 1.3;
}
</style>
