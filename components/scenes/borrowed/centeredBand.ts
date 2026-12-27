import type { Segment } from '../../geometry/ProbabilityBand.vue'
import { chineseFull } from '../../../data/geometry'
import { CHINESE_SEGMENTS, RAIN_BAND } from '../../../data/probability'

/**
 * Share of the Chinese candidates before and after centering. Illustrative for
 * this sentence, but as large as the average over the whole evaluation: the
 * language error turned into a probability per character (about 97% and 86%).
 */
const BYTES_PER_CHARACTER = 3
const shareOf = (languageError: number) => 2 ** (-languageError * BYTES_PER_CHARACTER)
const SHARE = {
  before: shareOf(chineseFull.languageError.before.value),
  after: shareOf(chineseFull.languageError.after.value),
}

const isChinese = (segment: Segment) => CHINESE_SEGMENTS.includes(segment.id)
const drawnShare = RAIN_BAND.filter(isChinese).reduce((sum, s) => sum + s.share, 0)

/** The band of the other slides with another share for Chinese as a whole */
const withChineseShare = (share: number): Segment[] => RAIN_BAND.map(s => ({
  ...s,
  share: s.share * (isChinese(s) ? share / drawnShare : (1 - share) / (1 - drawnShare)),
}))

export const ORIGINAL_BAND = withChineseShare(SHARE.before)
export const CENTERED_BAND = withChineseShare(SHARE.after)

/** Middle of the Chinese candidates in the band after centering, 0–1 */
const before = CENTERED_BAND.slice(0, CENTERED_BAND.findIndex(isChinese)).reduce((sum, s) => sum + s.share, 0)
export const CHINESE_CENTER = before + SHARE.after / 2
