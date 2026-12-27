/**
 * One French sentence, split by the tokenizer the experiments use
 * (Qwen3). Fake-French keeps the text and gives every token except shared ones
 * (digits, whitespace, punctuation) a new ID.
 */
export interface FrenchToken {
  text: string
  /** Same ID in both rows */
  shared?: boolean
  /** Illustration: the original ID also occurs in text of this language */
  alsoIn?: 'en' | 'es' | 'de'
}

export const FRENCH_TOKENS: FrenchToken[] = [
  { text: 'Le', alsoIn: 'en' },
  { text: ' mus', alsoIn: 'en' },
  { text: 'ée' },
  { text: ' ou', alsoIn: 'en' },
  { text: 'vre' },
  { text: ' à' },
  { text: ' ne', alsoIn: 'de' },
  { text: 'uf', alsoIn: 'de' },
  { text: ' heures' },
  { text: ' du', alsoIn: 'de' },
  { text: ' mat', alsoIn: 'en' },
  { text: 'in', alsoIn: 'es' },
  { text: '.', shared: true },
]

/** French source of `SCORED.english` (data/prompts.ts), same tokenizer */
export const FRENCH_SCORED_TOKENS: FrenchToken[] = [
  { text: 'La' },
  { text: ' grande' },
  { text: ' s' },
  { text: 'œur' },
  { text: ' a' },
  { text: ' prêt' },
  { text: 'é' },
  { text: ' un' },
  { text: ' livre' },
  { text: ' à' },
  { text: ' son' },
  { text: ' petit' },
  { text: ' fr' },
  { text: 'ère' },
  { text: '.', shared: true },
]
