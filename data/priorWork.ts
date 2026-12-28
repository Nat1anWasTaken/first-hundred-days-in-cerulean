/**
 * Artetxe et al. (ACL 2020), Tables 1 to 3: JointMulti 200k voc, MonoTrans token
 * emb and CLWE 768d ident. All values are means over the languages other than
 * English, computed from the tables; the "avg" columns of the paper include English.
 */

/** Drawn as a line across the bars of `PRIOR_GROUPS` */
export const PRIOR_BASELINE = { label: '多語 BERT', sublabel: '15 種語言一起讀' }

export const PRIOR_GROUPS = [
  { label: '英文 BERT＋重新學的 Embedding', sublabel: '固定 Transformer，用該語言的文本學', color: 'var(--lang-en)' },
  { label: '英文 BERT＋事後對齊的詞向量', sublabel: '各語言分開訓練，再對齊到英文', color: 'var(--lang-en)' },
]

/** F1; `values` in the order of `PRIOR_GROUPS` */
export const PRIOR_QA = { baseline: 64.0, values: [58.8, 35.1] }

/** Accuracy in %; `values` in the order of `PRIOR_GROUPS` */
export const PRIOR_CLASSIFICATION = [
  { task: '文件分類', dataset: 'MLDoc，5 種語言', baseline: 78.1, values: [78.8, 79.8] },
  { task: '兩句是否同義', dataset: 'PAWS-X，4 種語言', baseline: 85.3, values: [84.1, 81.2] },
  { task: '兩句的推論關係', dataset: 'XNLI，14 種語言', baseline: 69.7, values: [66.7, 58.5] },
]
