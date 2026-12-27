import type { Segment } from '../components/geometry/ProbabilityBand.vue'

/**
 * Illustrative next-token probabilities. They only show how a score splits into
 * "which language" and "which token inside it"; none of them was measured.
 */

/** After 「今天下了一場大」: little for Chinese as a whole, and 「雪」 ahead of 「雨」 */
export const RAIN_BAND: Segment[] = [
  { id: 'en', label: '英', share: 0.3, color: 'var(--lang-en)' },
  { id: 'es', label: '西', share: 0.15, color: 'var(--lang-es)', darkText: true },
  { id: 'zh-雨', label: '雨', share: 0.05, color: 'var(--lang-zh)' },
  { id: 'zh-雪', label: '雪', share: 0.08, color: '#8ab4f8', darkText: true },
  { id: 'zh-火', label: '火', share: 0.04, color: '#8ab4f8', darkText: true },
  { id: 'zh-風', label: '風', share: 0.04, color: '#8ab4f8', darkText: true },
  { id: 'zh-other', label: '…', share: 0.04, color: '#8ab4f8', darkText: true },
  { id: 'de', label: '德', share: 0.17, color: 'var(--lang-de)' },
  { id: 'ru', label: '俄', share: 0.13, color: 'var(--lang-ru)' },
]

/** The neighbouring segments that make up all Chinese candidates */
export const CHINESE_SEGMENTS = RAIN_BAND.filter(s => s.id.startsWith('zh-')).map(s => s.id)

/**
 * After "… lent her younger brother a": English original text, before and after
 * the unseen vectors are scaled up at both ends
 */
const bookBand = (book: number, en: number, es: number, zh: number, de: number, ru: number): Segment[] => [
  { id: 'en-book', label: 'book', share: book, color: 'var(--lang-en)' },
  { id: 'en-other', label: '英', share: en, color: '#81c995', darkText: true },
  { id: 'es', label: '西', share: es, color: 'var(--lang-es)', darkText: true },
  { id: 'zh', label: '中', share: zh, color: 'var(--lang-zh)' },
  { id: 'de', label: '德', share: de, color: 'var(--lang-de)' },
  { id: 'ru', label: '俄', share: ru, color: 'var(--lang-ru)' },
]
export const BOOK_BAND = {
  original: bookBand(0.36, 0.26, 0.09, 0.13, 0.09, 0.07),
  scaledBothEnds: bookBand(0.2, 0.16, 0.09, 0.39, 0.09, 0.07),
}

/** After "Le musée ouvre à neuf" in Fake-French */
export const FAKE_FRENCH_BAND: Segment[] = [
  { id: 'en', label: '英', share: 0.18, color: 'var(--lang-en)' },
  { id: 'es', label: '西', share: 0.13, color: 'var(--lang-es)', darkText: true },
  { id: 'ff-heures', label: 'heures', share: 0.13, color: 'var(--lang-fake-fr)' },
  { id: 'ff-du', label: 'du', share: 0.09, color: '#c58af9', darkText: true },
  { id: 'ff-mat', label: 'mat', share: 0.08, color: '#c58af9', darkText: true },
  { id: 'ff-vre', label: 'vre', share: 0.07, color: '#c58af9', darkText: true },
  { id: 'ff-other', label: '…', share: 0.05, color: '#c58af9', darkText: true },
  { id: 'zh', label: '中', share: 0.09, color: 'var(--lang-zh)' },
  { id: 'de', label: '德', share: 0.1, color: 'var(--lang-de)' },
  { id: 'ru', label: '俄', share: 0.08, color: 'var(--lang-ru)' },
]

/** The neighbouring segments that make up all Fake-French candidates */
export const FAKE_FRENCH_SEGMENTS = FAKE_FRENCH_BAND.filter(s => s.id.startsWith('ff-')).map(s => s.id)
