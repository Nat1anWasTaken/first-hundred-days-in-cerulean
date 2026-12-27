import type { LanguageId } from './languages'

/** The earlier experiment closest to ours, https://aclanthology.org/2020.acl-main.421 */
export const PRIOR_WORK = {
  title: 'On the Cross-lingual Transferability of Monolingual Representations',
  source: 'Artetxe, Ruder & Yogatama · ACL 2020',
} as const

/**
 * Fixed, aligned word vectors under a BERT trained in English, tested in the
 * five languages of this talk. Tables 2 and 3 of the paper, the row for aligned
 * vectors with 768 dimensions.
 */
export const PRIOR_WORK_RESULTS: { task: string, metric: string, scores: [LanguageId, number][] }[] = [
  { task: '文件分類', metric: '準確率', scores: [['en', 94.7], ['es', 77.0], ['de', 88.7], ['ru', 67.6], ['zh', 78.3]] },
  { task: '問答', metric: 'F1', scores: [['en', 84.2], ['es', 58.0], ['de', 51.2], ['ru', 48.3], ['zh', 19.9]] },
]
