import { BOOK_INDEX } from '../../../data/prompts'

/** Milliseconds per word of the prompt cursor */
export const SCAN_PACE = {
  /** PromptScene: the scan is explained */
  first: 260,
  /** EnglishAfterCenteringScene */
  centered: 220,
  /** EnglishOnlyScene */
  englishOnly: 170,
} as const

/** Times for `scene.beats`: one per word, from `start` until the cursor stops on "book" */
export const scanTimes = (start: number, pace: number) =>
  Array.from({ length: BOOK_INDEX + 1 }, (_, i) => start + i * pace)
