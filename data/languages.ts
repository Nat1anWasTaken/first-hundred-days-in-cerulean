/** Languages in the experiments, with the colour each one keeps in every figure */
export const LANGUAGES = {
  en: { short: '英', name: '英文', color: 'var(--lang-en)' },
  es: { short: '西', name: '西班牙文', color: 'var(--lang-es)' },
  de: { short: '德', name: '德文', color: 'var(--lang-de)' },
  ru: { short: '俄', name: '俄文', color: 'var(--lang-ru)' },
  zh: { short: '中', name: '中文', color: 'var(--lang-zh)' },
} as const

export type LanguageId = keyof typeof LANGUAGES

/** What the retrained Transformers read */
export const FOUR_LANGUAGES: LanguageId[] = ['en', 'es', 'de', 'ru']
/** Share of the training tokens; English was sampled twice as often as each other language */
const FOUR_LANGUAGE_SHARES = [0.4, 0.2, 0.2, 0.2]
export const ENGLISH_ONLY: LanguageId[] = ['en']

/** Part of a strip kept for Chinese when the model never read it: drawn, but locked */
export const LOCKED_SHARE = 0.2
export const lockedShareOf = (languages: LanguageId[]) =>
  languages.length && !languages.includes('zh') ? LOCKED_SHARE : 0

/** Splits a strip of `width` into one segment per language, by its share of the data */
export function languageSegments(languages: LanguageId[], width: number) {
  const shares = languages.length === FOUR_LANGUAGE_SHARES.length
    ? FOUR_LANGUAGE_SHARES
    : languages.map(() => 1 / languages.length)
  let x = 0
  return languages.map((id, i) => {
    const segment = { id, ...LANGUAGES[id], x, width: shares[i] * width }
    x += segment.width
    return segment
  })
}
