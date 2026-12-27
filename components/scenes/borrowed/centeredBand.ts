import type { Segment } from '../../geometry/ProbabilityBand.vue'
import { CHINESE_SEGMENTS, RAIN_BAND } from '../../../data/probability'

/** Illustrative, not measured: how much of their share the Chinese candidates keep */
const CHINESE_KEEPS = 0.88

const isChinese = (segment: Segment) => CHINESE_SEGMENTS.includes(segment.id)
const chineseShare = RAIN_BAND.filter(isChinese).reduce((sum, s) => sum + s.share, 0)
const othersGrow = (1 - chineseShare * CHINESE_KEEPS) / (1 - chineseShare)

/** The band after centering: slightly less for Chinese as a whole */
export const CENTERED_BAND: Segment[] = RAIN_BAND.map(s => ({
  ...s,
  share: s.share * (isChinese(s) ? CHINESE_KEEPS : othersGrow),
}))

/** Middle of the Chinese candidates in that band, 0–1 */
const before = CENTERED_BAND.slice(0, CENTERED_BAND.findIndex(isChinese)).reduce((sum, s) => sum + s.share, 0)
export const CHINESE_CENTER = before + chineseShare * CHINESE_KEEPS / 2
