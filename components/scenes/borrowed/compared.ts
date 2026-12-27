import type { PairingPoint } from '../../geometry/PairingDiagram.vue'
import { TRAINING } from '../../../data/experiments'

/**
 * The two models of part ④. Table colour and name are the same wherever they
 * appear: as a drawn model, as a sign and in the charts.
 */
interface Compared {
  id: 'own' | 'qwen'
  embedding: 'multilingual' | 'qwen'
  /** The complete model the embedding is taken from */
  source: string
  sourceSize: string
  /** The embedding on its own */
  name: string
  color: string
  tableSeed: number
  /** Illustrative vectors of 「書」 and 「雨」 in this embedding */
  points: { pointA: PairingPoint, pointB: PairingPoint }
}

export const COMPARED: Compared[] = [
  {
    id: 'own',
    embedding: 'multilingual',
    source: '自訓多語言模型',
    sourceSize: TRAINING.modelSize,
    name: '自訓 Embedding',
    color: 'var(--lang-zh)',
    tableSeed: 11,
    points: {
      pointA: { x: -55, y: 62, color: 'var(--vector-a)' },
      pointB: { x: 62, y: 44, color: 'var(--vector-b)' },
    },
  },
  {
    id: 'qwen',
    embedding: 'qwen',
    source: 'Qwen3-0.6B-Base',
    sourceSize: '0.6B',
    name: 'Qwen3 Embedding',
    color: 'var(--google-ink)',
    tableSeed: 29,
    points: {
      pointA: { x: -20, y: 46, color: 'var(--google-ink)' },
      pointB: { x: 84, y: 66, color: '#9aa0a6' },
    },
  },
]
