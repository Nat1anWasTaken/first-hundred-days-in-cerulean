import { BERT_SENTENCE, COMMA_SENTENCE, GPT2_SENTENCE } from '../../../data/attention'

/**
 * Token positions. Every sentence is placed so that `went` stands at the same x,
 * and arcs can land exactly on token centres.
 */
export interface Sentence {
  tokens: string[]
  /** Centre of each token */
  x: number[]
  /** Position of `went` in the list */
  source: number
}

export const TOKEN_SIZE = 24
const TOKEN_GAP = 30
export const WENT = { x: 672, width: 55 } as const

/** Measured in Google Sans at TOKEN_SIZE */
const TOKEN_WIDTH: Record<string, number> = {
  '[CLS]': 59, '[SEP]': 56,
  'It': 15, 'was': 44, 'late': 40, 'so': 27, 'We': 36, 'we': 33, 'went': WENT.width, 'home': 62,
  '.': 5, ',': 5,
}

function layOut(tokens: string[]): Sentence {
  let edge = 0
  const centers = tokens.map((token) => {
    const center = edge + TOKEN_WIDTH[token] / 2
    edge += TOKEN_WIDTH[token] + TOKEN_GAP
    return center
  })
  const source = tokens.indexOf('went')
  const shift = WENT.x - centers[source]
  return { tokens, source, x: centers.map(center => center + shift) }
}

const isSeparator = (token: string) => token.startsWith('[')

export const bertSentence = layOut(BERT_SENTENCE)
export const commaSentence = layOut(COMMA_SENTENCE)

/** Same words at the same places; the gap shows where BERT has its [SEP] */
export const gpt2Sentence: Sentence = {
  tokens: GPT2_SENTENCE,
  x: bertSentence.x.filter((_, i) => !isSeparator(BERT_SENTENCE[i])),
  source: GPT2_SENTENCE.indexOf('went'),
}
