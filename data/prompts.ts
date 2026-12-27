interface SentencePair {
  zh: string
  en: string
}

/** The three demonstrations at the top of the prompt, never replaced */
export const DEMONSTRATIONS: SentencePair[] = [
  { zh: '我喜歡喝茶。', en: 'I like drinking tea.' },
  { zh: '火車準時到了。', en: 'The train arrived on time.' },
  { zh: '她打開了窗戶。', en: 'She opened the window.' },
]

/** The pair that is scored. Only the Chinese line is swapped. */
export const SCORED = {
  correct: '姐姐把書借給弟弟。',
  unrelated: '外面又下起大雨了。',
  english: 'The older sister lent her younger brother a book.',
} as const

/** The sentence whose next character is 「雨」 */
export const RAIN_CONTEXT = '今天下了一場大'
export const RAIN_ANSWER = '雨'

/** The scored translation word by word; the cursor walks over these */
export const ENGLISH_WORDS = ['The', 'older', 'sister', 'lent', 'her', 'younger', 'brother', 'a', 'book', '.']
/** Where the presenter stops to ask how likely the model finds the next word */
export const BOOK_INDEX = ENGLISH_WORDS.indexOf('book')
