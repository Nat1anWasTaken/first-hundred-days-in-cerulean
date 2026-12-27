<script setup lang="ts">
import { CONTINUATION_TEST } from '../../../data/experiments'
import StageNote from '../../stage/StageNote.vue'

/** How the continuations were sampled and, once the chart is there, judged */
withDefaults(defineProps<{ show?: boolean, judged?: boolean }>(), { show: true, judged: true })
</script>

<template>
  <StageNote side="left" :show="show">
    <tspan>FLORES+ {{ CONTINUATION_TEST.sentences }} 句，每句取樣 {{ CONTINUATION_TEST.samplesPerSentence }} 次</tspan>
    <tspan :style="{ opacity: judged ? 1 : 0, transition: 'opacity 400ms ease' }">；fastText 只判讀新增且至少 {{ CONTINUATION_TEST.minimumCharacters }} 字元的部分；分母只含可判讀的續寫</tspan>
  </StageNote>
</template>
