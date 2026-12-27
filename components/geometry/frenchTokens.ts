import type { FrenchToken } from '../../data/fakeFrench'
import { FRENCH_TOKENS } from '../../data/fakeFrench'

/** Geometry of `FrenchTokens`, shared with scenes that draw lines to a token */
export const FRENCH_ROW = { height: 44, lowerY: 84, fontSize: 23 } as const

const GAP = 5
const WORD_GAP = 9
/** Average advance of the font; wide enough for every token used here */
const CHARACTER = 13.2

interface PlacedToken extends FrenchToken {
  label: string
  left: number
  width: number
}

export function layoutTokens(tokens: FrenchToken[]): PlacedToken[] {
  let left = 0
  return tokens.map((token) => {
    const label = token.text.trim()
    const width = label.length * CHARACTER + 16
    // A leading space belongs to the token: show it as a wider gap before the word
    if (left && token.text.startsWith(' '))
      left += WORD_GAP
    const placed = { ...token, label, left, width }
    left += width + GAP
    return placed
  })
}

export const FRENCH_LAYOUT = layoutTokens(FRENCH_TOKENS)

const lastToken = FRENCH_LAYOUT[FRENCH_LAYOUT.length - 1]
export const FRENCH_WIDTH = lastToken.left + lastToken.width
