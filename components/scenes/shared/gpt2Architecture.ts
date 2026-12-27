/** Geometry of the GPT-2 drawing, in stage units. Data flows from bottom to top. */
export const COLUMN = 690
export const BOX = { width: 210, height: 26 } as const

/** Vertical centre of every part */
export const ROW = {
  softmax: 48,
  linear: 86,
  finalNorm: 124,
  addMlp: 168,
  mlp: 204,
  normMlp: 242,
  addAttention: 282,
  attention: 320,
  normAttention: 358,
  addPosition: 416,
  embedding: 454,
  ids: 494,
} as const

/** The part that is repeated 12 times */
export const BLOCK = { x: 557, y: 146, width: 286, height: 250 } as const

/** Residual connections leave the column at `from` and are added again at `to` */
export const RESIDUAL_X = 819
export const RESIDUALS = [
  { from: 383, to: ROW.addAttention },
  { from: 263, to: ROW.addMlp },
] as const

export const EMBEDDINGS = {
  token: { x: 600, width: 164 },
  position: { x: 780, width: 164 },
} as const

/** The output layer reuses the token embedding: a line around the block */
export const TIE_X = 500

export const ATTENTION_BOX = { x: COLUMN, y: ROW.attention } as const
