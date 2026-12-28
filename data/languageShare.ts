/**
 * Share of Chinese on the web and in the training data of English-centric
 * LLMs, in percent. Only two numbers are published; the rest are estimates.
 *
 * - Common Crawl: CC-MAIN-2026-51, share of pages by CLD2 primary language
 *   (commoncrawl.github.io/cc-crawl-statistics/plots/languages)
 * - Llama 2: Table 10 of Touvron et al. 2023 (arXiv:2307.09288)
 * - Tokenizer: inferred from the BPE merge list by Hayase et al. 2024, Table 4
 *   (arXiv:2407.16607). This is the data the tokenizer was trained on, which
 *   need not be the model's pretraining mix. GPT-4 uses cl100k_base ("GPT-3.5"
 *   in the paper); GPT-5 uses o200k_base like GPT-4o (tiktoken model.py); Gemma
 *   uses a subset of the Gemini tokenizer; the Claude tokenizer is the one of
 *   Claude 1 and 2. A value of 0.0 in the paper is below 0.05.
 * - Llama 4: our own estimate. "10x more multilingual tokens than Llama 3"
 *   (8% of about 15T, arXiv:2407.21783) out of about 40T for Scout, with
 *   Chinese keeping its Llama 2 share of the non-English data.
 */
export type ShareSource = 'measured' | 'published' | 'tokenizer' | 'estimate'

export interface LanguageShare {
  id: string
  name: string
  note: string
  /** Percent */
  zh: number
  source: ShareSource
}

/** Llama 2: Chinese among the identified non-English data (all but en 89.70% and unknown 8.38%) */
const LLAMA2_ZH = 0.13
const ZH_AMONG_NON_ENGLISH = LLAMA2_ZH / (100 - 89.70 - 8.38)
const LLAMA4_MULTILINGUAL = 10 * 0.08 * 15 / 40 * 100

/** Both views start with Common Crawl, then show models by descending Chinese share. */
export const LANGUAGE_SHARES: LanguageShare[] = [
  { id: 'web', name: '網路上', note: 'Common Crawl', zh: 4.4242, source: 'measured' },
  { id: 'llama4', name: 'Llama 4', note: '2025 · 推測', zh: LLAMA4_MULTILINGUAL * ZH_AMONG_NON_ENGLISH, source: 'estimate' },
  { id: 'gpt5', name: 'GPT-4o、GPT-5', note: '2024–25 · 推測', zh: 0.8, source: 'tokenizer' },
  { id: 'llama3', name: 'Llama 3', note: '2024 · 推測', zh: 0.3, source: 'tokenizer' },
  { id: 'llama2', name: 'Llama 2', note: '2023 · 公開', zh: LLAMA2_ZH, source: 'published' },
  { id: 'claude', name: 'Claude 2', note: '2023 · 推測', zh: 0.1, source: 'tokenizer' },
  { id: 'gemini', name: 'Gemini', note: '2023 · 推測', zh: 0.1, source: 'tokenizer' },
  { id: 'gpt4', name: 'GPT-4', note: '2023 · 推測', zh: 0, source: 'tokenizer' },
]

/** A reported 0.0% was rounded to one decimal place. */
export function formatShare(row: LanguageShare) {
  if (row.zh < 0.05)
    return '<0.05%'
  const digits = row.source === 'published' ? 2 : 1
  const prefix = row.source === 'estimate' ? '約 ' : ''
  return `${prefix}${row.zh.toFixed(digits)}%`
}
