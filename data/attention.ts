/**
 * September: what BERT and GPT-2 look at.
 * The attention lines are typical patterns, not measurements of this sentence.
 */

/** Tokens the arcs start from and land on are given by their position in the list */
export const BERT_SENTENCE = ['[CLS]', 'It', 'was', 'late', '.', '[SEP]', 'We', 'went', 'home', '.', '[SEP]']
export const GPT2_SENTENCE = ['It', 'was', 'late', '.', 'We', 'went', 'home', '.']
export const COMMA_SENTENCE = ['It', 'was', 'late', ',', 'so', 'we', 'went', 'home', '.']

/** Heads named as in the paper (BERT, layer-head) and in our Lab (GPT-2, L·H·) */
export const HEADS = {
  broad: { name: '1-1', looksAt: [0, 1, 2, 3, 4, 5, 6, 8, 9, 10] },
  nextToken: { name: '3-1', looksAt: [8] },
  bertPeriod: { name: '11-6', looksAt: [4, 9] },
  separator: { name: '8-7', looksAt: [5, 10] },
  self: { name: 'L0H3', looksAt: [5] },
  previousToken: { name: 'L4H11', looksAt: [4] },
  period: { name: 'L2H6', looksAt: [3] },
  comma: { name: 'L1H5', looksAt: [3] },
} as const

/** Average share of attention on visible periods, in percent (GPT-2 only) */
export const PERIOD_ATTENTION = {
  uniform: 2.65,
  head: 19.63,
  positions: 45_679,
} as const
