import type { LanguageId } from './languages'

/** The earlier experiment closest to ours, https://aclanthology.org/2020.acl-main.421 */
export const PRIOR_WORK = {
  title: 'On the Cross-lingual Transferability of Monolingual Representations',
  source: 'Artetxe, Ruder & Yogatama · ACL 2020',
} as const

/**
 * Fixed, aligned word vectors under a BERT trained in English, tested in the
 * five languages of this talk. Tables 2 and 3 of the paper: `score` is the row for
 * aligned vectors with 768 dimensions (CLWE), `joint` the BERT pre-trained on all
 * languages together (JointMulti, 200k vocabulary). Both fine-tuned in English only.
 */
export const PRIOR_WORK_RESULTS: { task: string, metric: string, scores: [language: LanguageId, score: number, joint: number][] }[] = [
  { task: '文件分類', metric: '準確率', scores: [['en', 94.7, 91.9], ['es', 77.0, 80.9], ['de', 88.7, 89.3], ['ru', 67.6, 71.8], ['zh', 78.3, 66.2]] },
  { task: '問答', metric: 'F1', scores: [['en', 84.2, 82.7], ['es', 58.0, 74.3], ['de', 51.2, 71.3], ['ru', 48.3, 70.2], ['zh', 19.9, 51.5]] },
]
