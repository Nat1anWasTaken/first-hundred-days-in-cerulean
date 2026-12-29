/**
 * Every measured number of "Seen Through Geometry".
 *
 * BPB = bits per byte, lower is better. `about()` marks values derived from
 * rounded differences; they are shown with 「約」. Seed 42 unless noted.
 */
export interface Score {
  value: number
  approx?: boolean
}

const exact = (value: number): Score => ({ value })
const about = (value: number): Score => ({ value, approx: true })

/** The two small models, picking the right token among Chinese candidates */
export const maskEffect = {
  unmasked: exact(4.473),
  /** 4.473 minus the measured difference of 0.2858 */
  masked: about(4.187),
}

/** UTF-8 bytes of one Chinese character */
const BYTES_PER_CHINESE_CHARACTER = 3

/**
 * How many times more probability the masked model gives the right character,
 * as a geometric mean: 0.2858 BPB × 3 bytes ≈ 0.86 bit per character, 2^0.86 ≈ 1.8
 */
export const maskEffectRatio = 2 ** (0.2858 * BYTES_PER_CHINESE_CHARACTER)

/** Predicting the English translation, after an unrelated or the correct source sentence */
export const english = {
  multilingual: { unrelated: exact(1.175), correct: exact(0.727) },
  /** Fixed multilingual embedding, retrained on en/es/de/ru */
  frozen: { unrelated: exact(1.128), correct: exact(0.857) },
  frozenMean: { unrelated: exact(1.109), correct: exact(1.082) },
  frozenShuffle: { unrelated: exact(1.104), correct: exact(1.074) },
  frozenCentered: { unrelated: exact(1.149), correct: exact(0.923) },
  frozenSeed43: { unrelated: exact(1.135), correct: exact(0.839) },
  /**
   * Trained from scratch on en/es/de/ru, embedding included; the Chinese rows
   * keep their random initial values. nano4 evals/b0/b0-lower.json,
   * step-19073, floor=false, metrics["delta/zh-en"]: 1.16837 → 1.14220,
   * gain 0.02617. (0.029 is b0-lower-floor-all, not this model.)
   */
  random: { unrelated: exact(1.168), correct: exact(1.142) },
  /** Trainable embedding, full softmax */
  unmasked: { unrelated: exact(1.118), correct: exact(1.090) },
  englishOnly: { unrelated: exact(1.092), correct: exact(0.874) },
  englishOnlySeed43: { unrelated: exact(1.128), correct: exact(0.949) },
  qwen: { unrelated: exact(1.128), correct: exact(0.890) },
}

/**
 * Translation gain (unrelated − correct BPB) of the trainable, masked model.
 * The research log records only its difference to `frozen`, not the two
 * scores: A4c − A1 = −0.236 (A4c §6, seed 42,
 * https://app.notion.com/p/4204aa3c57658170998ec296754e9c02). With the 0.271
 * of this talk, 0.271 − 0.236 ≈ 0.035; the unmasked 0.028 plus its +0.007
 * (A4a) gives the same. A1's own summary has 0.270, hence 「約」.
 */
export const MASKED_TRANSLATION_GAIN = about(0.035)

/**
 * Translation gain (unrelated − correct BPB), measured as a difference; the
 * research log does not record the two scores. Seed 42.
 */
export const translationGain = {
  /** `maskedScaled`: https://app.notion.com/p/4244aa3c576581db91e7d2b6b8371f99 */
  maskedScaled: exact(0.134),
  /** `directionOnly`: https://app.notion.com/p/4244aa3c576581d1a3f0edc2aeffbd04 */
  directionOnly: exact(0.087),
}

/** Same task with Fake-French source sentences, fixed multilingual embedding */
export const englishFromFakeFrench = {
  original: { unrelated: exact(1.162), correct: exact(0.774) },
  shuffle: { unrelated: exact(1.101), correct: exact(1.099) },
}

/** Picking the right token among Chinese candidates */
export const chinese = {
  multilingual: exact(1.457),
  frozen: { original: exact(3.618), mean: about(4.331), shuffle: about(4.242) },
  random: { original: exact(3.498), mean: exact(4.530) },
  /** Trainable embedding, full softmax */
  unmasked: { original: about(3.753), mean: about(4.324), shuffle: about(3.753) },
  /** Trainable embedding, masked: only the training languages move */
  masked: { original: about(3.734), shuffle: about(3.789) },
  /** `masked`, with the Chinese input vectors scaled up at inference */
  maskedScaled: { original: about(3.399), shuffle: about(3.766) },
  /** Trainable embedding, masked, vector lengths fixed during training */
  directionOnly: { original: about(3.514), shuffle: about(3.629) },
  qwen: { original: exact(4.389), shuffle: about(4.936), centered: about(3.233) },
  /** Mean-centering of `frozen` */
  frozenCentered: { byFrequency: about(3.061), equalWeight: about(3.011) },
}

export const chineseSeed43 = {
  frozen: { original: about(3.597), shuffle: about(4.285) },
  masked: { original: about(3.709), shuffle: about(3.851) },
  maskedScaled: { original: about(3.374), shuffle: about(3.803) },
}

/** Picking the right token among Fake-French candidates */
export const fakeFrench = {
  frozen: { original: exact(3.061), shuffle: about(4.543) },
  masked: { original: about(3.945), shuffle: about(4.098) },
  maskedScaled: { original: about(3.679), shuffle: about(3.962) },
  directionOnly: { original: about(3.819), shuffle: about(4.122) },
}

/** Fake-French over the full vocabulary, original pairing */
export const fakeFrenchFull = {
  frozen: exact(4.150),
  directionOnly: exact(4.212),
  /** directionOnly − frozen; the first two add up to the third */
  difference: { language: -0.696, withinLanguage: 0.758, total: 0.062 },
}

/** Chinese over the full vocabulary: `frozen` before and after centering by frequency */
export const chineseFull = {
  before: exact(3.632),
  after: exact(3.131),
  /** Overall minus the score among Chinese candidates in the same evaluation (3.619, 3.061) */
  languageError: { before: about(0.013), after: about(0.070) },
  /** after − before; the parts are rounded one by one */
  difference: { language: 0.057, withinLanguage: -0.557, total: -0.501 },
}

/** Dictionary lookup in the embedding table: how often the first hit is right (%) */
export const lookup = {
  frozen: { enToZh: 48.4, newIdToOriginal: 80.0 },
  unmasked: { enToZh: 1.2, newIdToOriginal: 0.0 },
  masked: { enToZh: 46.2, newIdToOriginal: 78.2 },
}

/** Training progress (%) at which `unmasked` no longer finds any original French token */
export const FRENCH_LOST_AT = 5

/** Chinese BPB that shuffling adds to `unmasked` */
export const UNMASKED_SHUFFLE_INCREASE = 0.0001

/** RMS length of the en/es/de/ru vectors relative to the Chinese ones after training */
export const trainedScaleRatio = 5.6

/** English text BPB when unseen vectors are scaled at both ends */
export const scaleBothEnds = { before: 1.12, after: 1.71 }

/** Number of FLORES+ sentence pairs behind every English score */
export const FLORES_PAIRS = 1012
export const FLORES_LABEL = `FLORES+ · ${FLORES_PAIRS.toLocaleString('en')} 組`
