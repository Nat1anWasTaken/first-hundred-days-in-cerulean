import type { LanguageId } from './languages'
import { ENGLISH_ONLY, FOUR_LANGUAGES } from './languages'

/**
 * How each model of the November experiments is named and drawn. Used for chart
 * rows, so a model looks the same every time it returns.
 */
interface ModelInfo {
  name: string
  note?: string
  embedding: 'multilingual' | 'random' | 'qwen'
  /** Lock on the embedding: no vector changes during training */
  pinned: boolean
  /** What the Transformer has read */
  languages: LanguageId[]
}

export const MODELS = {
  multilingual: { name: '完整多語言模型', note: '兩部分都讀過中文', embedding: 'multilingual', pinned: false, languages: [...FOUR_LANGUAGES, 'zh'] },
  frozen: { name: '固定 Embedding', note: '四語重練', embedding: 'multilingual', pinned: true, languages: FOUR_LANGUAGES },
  random: { name: 'Random', note: '中文向量隨機初始化', embedding: 'random', pinned: false, languages: FOUR_LANGUAGES },
  unmasked: { name: 'Embedding 可更新', note: '無遮罩', embedding: 'multilingual', pinned: false, languages: FOUR_LANGUAGES },
  masked: { name: '只更新訓練語言', note: '有遮罩', embedding: 'multilingual', pinned: false, languages: FOUR_LANGUAGES },
  maskedScaled: { name: '只更新訓練語言', note: '再放大中文輸入', embedding: 'multilingual', pinned: false, languages: FOUR_LANGUAGES },
  directionOnly: { name: '只更新訓練語言', note: '訓練時只改方向', embedding: 'multilingual', pinned: false, languages: FOUR_LANGUAGES },
  englishOnly: { name: '純英文', note: '固定同一張 Embedding', embedding: 'multilingual', pinned: true, languages: ENGLISH_ONLY },
  qwen: { name: 'Qwen3 Embedding', note: '四語重練', embedding: 'qwen', pinned: true, languages: FOUR_LANGUAGES },
} satisfies Record<string, ModelInfo>

/** Second line of `frozen` next to models without the mask: what differs between them */
export const FROZEN_MASK_NOTE = '有遮罩'

export type ModelId = keyof typeof MODELS
