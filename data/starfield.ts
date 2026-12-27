/**
 * The closing sky. The camera only pulls back; every field has one fixed place.
 *
 * x, y  position in the final panorama, on the 980 × 551 slide canvas
 * name  one entry per line; long names break between words
 * above put the name above the cluster instead of below
 */
interface SkyField {
  name: string[]
  x: number
  y: number
  above?: boolean
}

interface SkyStop {
  /** Magnification compared with the final panorama */
  zoom: number
  /** Camera move that leads to this stop (ms) */
  duration: number
  /** Size and brightness of the names that appear at this stop, in the panorama */
  size: number
  opacity: number
  fields: SkyField[]
}

export const SKY_STOPS: SkyStop[] = [
  {
    zoom: 5,
    duration: 0,
    size: 18,
    opacity: 1,
    fields: [
      { name: ['Linear Algebra'], x: 440, y: 304 },
      { name: ['Calculus'], x: 547, y: 242 },
    ],
  },
  {
    zoom: 2.4,
    duration: 2800,
    size: 18,
    opacity: 0.96,
    fields: [
      { name: ['Probability', 'Theory'], x: 372, y: 203 },
      { name: ['Statistics'], x: 328, y: 282 },
      { name: ['Optimization', 'Theory'], x: 572, y: 335 },
      { name: ['Information', 'Theory'], x: 634, y: 199 },
    ],
  },
  {
    zoom: 1.5,
    duration: 2400,
    size: 15,
    opacity: 0.86,
    fields: [
      { name: ['Real Analysis'], x: 496, y: 128 },
      { name: ['Measure Theory'], x: 362, y: 121 },
      { name: ['Stochastic', 'Processes'], x: 248, y: 158 },
      { name: ['Statistical', 'Learning Theory'], x: 224, y: 240 },
      { name: ['Discrete', 'Mathematics'], x: 254, y: 360 },
      { name: ['Algorithms'], x: 352, y: 397 },
      { name: ['Numerical Analysis'], x: 470, y: 414 },
      { name: ['Convex Analysis'], x: 616, y: 408 },
      { name: ['Differential', 'Equations'], x: 712, y: 368 },
      { name: ['Matrix Analysis'], x: 739, y: 271 },
      { name: ['Signal', 'Processing'], x: 738, y: 150 },
    ],
  },
  {
    zoom: 1,
    duration: 2900,
    size: 13.5,
    opacity: 0.74,
    fields: [
      { name: ['Causal Inference'], x: 192, y: 62 },
      { name: ['Decision Theory'], x: 330, y: 48 },
      { name: ['Functional Analysis'], x: 472, y: 58 },
      { name: ['Differential', 'Geometry'], x: 618, y: 44 },
      { name: ['Dynamical', 'Systems'], x: 794, y: 66 },
      { name: ['Control Theory'], x: 888, y: 186 },
      { name: ['Distributed', 'Systems'], x: 886, y: 402 },
      { name: ['Parallel', 'Computing'], x: 764, y: 474 },
      { name: ['Computer', 'Architecture'], x: 640, y: 484 },
      { name: ['Data Structures'], x: 510, y: 492 },
      { name: ['Computational', 'Complexity Theory'], x: 372, y: 472 },
      { name: ['Theory of', 'Computation'], x: 220, y: 470 },
      { name: ['Combinatorics'], x: 92, y: 440 },
      { name: ['Graph Theory'], x: 118, y: 338 },
      { name: ['Game Theory'], x: 82, y: 236 },
      { name: ['Design of', 'Experiments'], x: 100, y: 124 },
    ],
  },
]

/** Clusters without a name; some lie at the edge or outside the panorama */
export const UNNAMED_CLUSTERS: { x: number, y: number }[] = [
  { x: 30, y: 512 },
  { x: 168, y: 418 },
  { x: 300, y: 325 },
  { x: 420, y: 352 },
  { x: 530, y: 288 },
  { x: 462, y: 192 },
  { x: 582, y: 158 },
  { x: 668, y: 292 },
  { x: 700, y: 92 },
  { x: 812, y: 130 },
  { x: 900, y: 62 },
  { x: 958, y: 18 },
  { x: 962, y: 300 },
  { x: -20, y: 560 },
  { x: 1000, y: 105 },
]
