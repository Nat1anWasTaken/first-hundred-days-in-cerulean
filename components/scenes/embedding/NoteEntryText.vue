<script setup lang="ts">
import type { NoteEntry } from '../../../data/note'

/** One dated entry of the lab note */
defineProps<{ entry: NoteEntry }>()
</script>

<template>
  <div class="entry">
    <span class="date">{{ entry.date }}</span>
    <div>
      <p>{{ entry.text }}</p>
      <ul v-if="entry.sub">
        <li v-for="line in entry.sub" :key="line">{{ line }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.entry {
  display: grid;
  grid-template-columns: 72px 1fr;
  margin-bottom: 20px;
  color: var(--google-ink);
  font-size: 18px;
  line-height: 1.5;
}

.date {
  color: var(--google-muted);
  font-variant-numeric: tabular-nums;
}

p,
li {
  font-size: inherit;
  line-height: 1.5;
}

p {
  margin: 0;
}

ul {
  margin: 6px 0 0;
  padding-left: 22px;
  list-style: disc;
}

li {
  margin: 0 0 6px;
}

li::marker {
  color: var(--google-muted);
}
</style>
