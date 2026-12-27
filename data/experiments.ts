/**
 * Setup of the "Seen Through Geometry" experiments, as written on the slides.
 * Results are in data/geometry.ts.
 */
export const TRAINING = {
  /** Models of the main experiments, and the data each one read */
  modelSize: '300M',
  amount: '20B tokens',
  /** The multilingual model, which the embedding was taken from */
  multilingualAmount: '24B tokens',
  multilingualMix: '四語 20B＋中文 2B＋Fake-French 2B',
  /** The two smaller models that show what the output mask does */
  smallModelSize: '150M',
  smallAmount: '5B tokens',
  /** Step at which the first four-language baseline was stopped */
  stoppedAtStep: 590,
} as const

/** Half sentences the models had to continue */
export const CONTINUATION_TEST = {
  sentences: 100,
  samplesPerSentence: 5,
  /** Shorter continuations are not judged */
  minimumCharacters: 20,
} as const
