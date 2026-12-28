<script setup lang="ts">
import { TRAINING } from '../../../data/experiments'
import { FOUR_LANGUAGES } from '../../../data/languages'
import { MODELS } from '../../../data/models'
import ModelFigure from '../../geometry/ModelFigure.vue'
import BrokenAlignmentPicture from './BrokenAlignmentPicture.vue'

/**
 * First picture of part 2–4: what a filmstrip cell opens to, and the state the
 * following scene continues from.
 */
defineProps<{ part: 2 | 3 | 4 }>()
</script>

<template>
  <!-- ② Start of training: fixed embedding, unseen tokens masked, 「書」 near book -->
  <BrokenAlignmentPicture v-if="part === 2" />
  <!-- ③ The first retrained model with its training data -->
  <ModelFigure
    v-else-if="part === 3"
    pinned
    show-band
    :band-amount="TRAINING.amount"
    :band-languages="FOUR_LANGUAGES"
    :trained-on="FOUR_LANGUAGES"
    :table-trained-on="MODELS.multilingual.languages"
  />
  <!-- ④ The multilingual model the embedding came from -->
  <ModelFigure
    v-else
    show-band
    band-to-table
    :band-languages="MODELS.multilingual.languages"
    :trained-on="MODELS.multilingual.languages"
    :table-trained-on="MODELS.multilingual.languages"
  />
</template>
