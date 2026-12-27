import { OPEN_QUESTIONS } from '../../../data/openQuestions'
import { createRandom } from '../../geometry/random'
import { CENTER, STAGE } from '../../stage/layout'

/**
 * Questions scattered around an empty centre, in stage coordinates. Each one
 * takes the first free place on its way outwards from a random direction, so
 * the field looks grown rather than set; the outer ones are cut by the edge.
 */
export interface PlacedQuestion {
  text: string
  size: number
  /** Centre of the line */
  x: number
  y: number
  opacity: number
  /** Milliseconds after the camera has started to pull back */
  delay: number
}

interface Box { x: number, y: number, width: number, height: number }

/** Kept free for the four pictures */
const CLEARING = { width: 262, height: 92 }

/** Full-width characters are one em wide, the others a little more than half */
const textWidth = (text: string, size: number) =>
  [...text].reduce((sum, c) => sum + (c.charCodeAt(0) > 0x2E80 ? 1 : 0.58), 0) * size

const overlaps = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) * 2 < a.width + b.width && Math.abs(a.y - b.y) * 2 < a.height + b.height

function placeQuestions(): PlacedQuestion[] {
  const random = createRandom(29)
  const between = (min: number, max: number) => min + random.next() * (max - min)
  const taken: Box[] = [{ ...CENTER, ...CLEARING }]

  return OPEN_QUESTIONS.map((text, i) => {
    const size = Math.max(between(15, 23) - i * 0.07, 11)
    const box = { x: 0, y: 0, width: textWidth(text, size) + between(12, 30), height: size + between(7, 16) }
    const start = between(0, 2 * Math.PI)
    for (let t = 0; t < 4000; t++) {
      const angle = start + t * 0.13
      const distance = 0.1 + t * 0.0009
      box.x = CENTER.x + Math.cos(angle) * distance * STAGE.width
      box.y = CENTER.y + Math.sin(angle) * distance * STAGE.height
      if (!taken.some(other => overlaps(box, other)))
        break
    }
    taken.push(box)
    /** 0 = centre, 1 = edge: the order in which the camera reaches them */
    const reach = Math.max(Math.abs(box.x - CENTER.x) / CENTER.x, Math.abs(box.y - CENTER.y) / CENTER.y)
    return { text, size, x: box.x, y: box.y, opacity: between(0.5, 1), delay: 500 + Math.min(reach, 1) * 2900 + between(0, 700) }
  })
}

export const QUESTIONS = placeQuestions()

/** How many times farther from the centre the questions must be for the last one to have left the slide */
export const SCATTER_DISTANCE = Math.max(...QUESTIONS.map(({ text, size, x, y }) => Math.min(
  (CENTER.x + textWidth(text, size)) / Math.abs(x - CENTER.x),
  (CENTER.y + size) / Math.abs(y - CENTER.y),
)))
