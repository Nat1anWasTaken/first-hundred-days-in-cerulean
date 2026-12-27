import type { Score } from '../../data/geometry'

/**
 * Standard chart placement. Scenes that hand a chart over to each other use the
 * same numbers, so rows stay where they are when the slide changes.
 */
export const CHART = {
  /** Left end of the scale; row labels are to the left of it */
  x: 330,
  /** Centre line of the first row */
  y: 210,
  width: 560,
  rowGap: 92,
  labelWidth: 266,
} as const

/** How far the grid reaches above the first and below the last centre line, in row gaps */
export const GRID = { above: 0.52, below: 0.42 } as const
/** Baseline of the header above the top of the grid */
export const HEADER_GAP = 52

/** Scales in BPB. Use one per task so that positions stay comparable. */
export const DOMAIN = {
  /** English translation */
  english: [0.6, 1.3] as [number, number],
  /** Chinese candidates, including the full multilingual model (1.457) */
  chineseWide: [1, 5] as [number, number],
  /** Chinese candidates once 1.457 has left */
  chinese: [3, 5] as [number, number],
  fakeFrench: [3, 5] as [number, number],
} as const

export const TASK = {
  english: '預測英文譯文',
  chinese: '從中文候選選字',
  fakeFrench: '從 Fake-French 候選選字',
  fullVocabulary: '完整詞表',
} as const

export const BPB_UNIT = '預測誤差（BPB，越低越好）'

export const formatScore = (score: Score) => score.value.toFixed(3)

/** 「相差約 0.694 BPB」; 「約」 when one of the scores is approximate */
export const formatGap = (a: Score, b: Score) =>
  `相差${a.approx || b.approx ? '約' : ''} ${Math.abs(a.value - b.value).toFixed(3)} BPB`
