import type { SkyCamera } from './skyCamera'
import { SKY_STOPS, UNNAMED_CLUSTERS } from '../../../data/starfield'
import { createRandom } from '../../geometry/random'
import { STAGE } from '../../stage/layout'
import { project } from './skyCamera'

/**
 * Paints dust, haze and star clusters for one camera position. The sky is
 * generated once from fixed seeds, so every slide, export and reload matches.
 */
type Rgb = [number, number, number]

interface Star {
  x: number
  y: number
  depth: number
  size: number
  alpha: number
  color: Rgb
}

const NAVY = { center: '#0b1633', edge: '#050b1e' }
const LANE: Rgb = [7, 14, 36]
const BLUE_WHITE: Rgb = [205, 224, 255]
const WHITE: Rgb = [245, 249, 255]
const VIOLET: Rgb = [201, 188, 255]
const WARM: Rgb = [255, 206, 150]
const HAZE_BLUE: Rgb = [74, 116, 214]
const HAZE_VIOLET: Rgb = [128, 98, 206]

const DUST = 5200
const HAZE = 190
/** Dark clouds that split the band */
const LANES = 90
const WARM_STARS = 16
/** How strongly stars grow when the camera is close */
const SIZE_BY_ZOOM = 0.45

/** The band runs from the lower left to the upper right through the centre */
const BAND = { length: 1400, width: 88, angle: Math.atan2(-STAGE.height, STAGE.width) }

const { next, normal } = createRandom(1120)
const pick = <T>(items: T[]) => items[Math.floor(next() * items.length)]

/** `along`: 0–1 from the lower left to the upper right end */
function onBand(spread: number, offset = 0, position = next()) {
  const along = (position - 0.5) * BAND.length
  // A slight wave keeps the band from looking ruled
  const across = offset + normal() * spread + Math.sin(along / 170) * 16
  return {
    x: STAGE.width / 2 + along * Math.cos(BAND.angle) - across * Math.sin(BAND.angle),
    y: STAGE.height / 2 + along * Math.sin(BAND.angle) + across * Math.cos(BAND.angle),
  }
}

const anywhere = () => ({ x: next() * STAGE.width, y: next() * STAGE.height })

const dust: Star[] = Array.from({ length: DUST }, () => ({
  ...(next() < 0.68 ? onBand(BAND.width) : anywhere()),
  depth: 0.12 + next() * 0.45,
  size: 0.45 + next() ** 4 * 0.95,
  alpha: 0.2 + next() ** 2 * 0.75,
  color: pick([BLUE_WHITE, BLUE_WHITE, WHITE, VIOLET]),
}))

const haze = Array.from({ length: HAZE }, (_, i) => ({
  // Evenly spread along the band, so it has no gaps and no bright lumps
  ...onBand(BAND.width * 0.5, 0, (i + next()) / HAZE),
  size: 45 + next() * 95,
  alpha: 0.045 + next() * 0.05,
  color: next() < 0.6 ? HAZE_BLUE : HAZE_VIOLET,
}))

const lanes = Array.from({ length: LANES }, (_, i) => ({
  ...onBand(13, 10, (i + next()) / LANES),
  size: 22 + next() * 42,
  alpha: 0.08 + next() * 0.14,
}))

function cluster(center: { x: number, y: number }, count: number, radius: number, brightness: number): Star[] {
  const tint = pick([BLUE_WHITE, BLUE_WHITE, VIOLET])
  const core: Star = { ...center, depth: 1, size: 1.7 * brightness, alpha: 0.95, color: WHITE }
  const members = Array.from({ length: count }, () => ({
    x: center.x + normal() * radius,
    y: center.y + normal() * radius * 0.72,
    depth: 1,
    size: (0.4 + next() ** 4 * 0.9) * brightness,
    alpha: 0.35 + next() * 0.6,
    color: next() < 0.7 ? tint : WHITE,
  }))
  return [core, ...members]
}

const namedClusters = SKY_STOPS.flatMap((stop, tier) =>
  stop.fields.flatMap(field => cluster(field, 34 - tier * 5, 8.5 - tier * 0.8, 1.15 - tier * 0.12)))
const unnamedClusters = UNNAMED_CLUSTERS.flatMap(center => cluster(center, 22, 8, 0.72))

/** A few warm points, away from the centre */
const warmStars: Star[] = Array.from({ length: WARM_STARS }, () => {
  const angle = next() * Math.PI * 2
  const distance = 0.62 + next() * 0.36
  return {
    x: STAGE.width / 2 * (1 + Math.cos(angle) * distance),
    y: STAGE.height / 2 * (1 + Math.sin(angle) * distance),
    depth: 0.8,
    size: 0.8 + next() * 0.6,
    alpha: 0.85,
    color: WARM,
  }
})

const stars = [...unnamedClusters, ...namedClusters, ...warmStars]
/** Centres of the soft light around each named cluster */
const halos = SKY_STOPS.flatMap((stop, tier) => stop.fields.map(field => ({ x: field.x, y: field.y, alpha: 0.3 - tier * 0.05 })))

/** Soft round spot, painted once per colour and then only scaled */
const spots = new Map<string, HTMLCanvasElement>()
function spot(color: Rgb, kind: 'star' | 'haze') {
  const key = `${kind}-${color}`
  if (!spots.has(key)) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 128
    const context = canvas.getContext('2d')!
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64)
    const falloff = kind === 'star'
      ? [[0, 1], [0.1, 0.95], [0.18, 0.32], [0.4, 0.08], [1, 0]]
      : [[0, 1], [0.25, 0.72], [0.5, 0.33], [0.75, 0.09], [1, 0]]
    for (const [at, alpha] of falloff)
      gradient.addColorStop(at, `rgba(${color}, ${alpha})`)
    context.fillStyle = gradient
    context.fillRect(0, 0, 128, 128)
    spots.set(key, canvas)
  }
  return spots.get(key)!
}

/**
 * Soft light of the band. It has no fine detail, so it is painted on a small
 * canvas and enlarged, which keeps the camera move smooth.
 */
const HAZE_SCALE = 0.25
const HAZE_DEPTH = 0.3
let hazeCanvas: HTMLCanvasElement | undefined

function paintHaze(camera: SkyCamera) {
  if (!hazeCanvas) {
    hazeCanvas = document.createElement('canvas')
    hazeCanvas.width = Math.ceil(STAGE.width * HAZE_SCALE)
    hazeCanvas.height = Math.ceil(STAGE.height * HAZE_SCALE)
  }
  const context = hazeCanvas.getContext('2d')!
  context.setTransform(HAZE_SCALE, 0, 0, HAZE_SCALE, 0, 0)
  paintBackground(context)
  const growth = camera.zoom ** HAZE_DEPTH
  context.globalCompositeOperation = 'lighter'
  for (const cloud of haze) {
    const { x, y } = project(cloud.x, cloud.y, camera, HAZE_DEPTH)
    drawSpot(context, spot(cloud.color, 'haze'), x, y, cloud.size * growth, cloud.alpha)
  }
  context.globalCompositeOperation = 'source-over'
  for (const lane of lanes) {
    const { x, y } = project(lane.x, lane.y, camera, HAZE_DEPTH)
    drawSpot(context, spot(LANE, 'haze'), x, y, lane.size * growth, lane.alpha)
  }
  return hazeCanvas
}

function paintBackground(context: CanvasRenderingContext2D) {
  const { width, height } = STAGE
  context.globalCompositeOperation = 'source-over'
  context.globalAlpha = 1
  const background = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.62)
  background.addColorStop(0, NAVY.center)
  background.addColorStop(1, NAVY.edge)
  context.fillStyle = background
  context.fillRect(0, 0, width + 4, height + 4)
}

function drawSpot(context: CanvasRenderingContext2D, image: HTMLCanvasElement, x: number, y: number, radius: number, alpha: number) {
  if (x < -radius || y < -radius || x > STAGE.width + radius || y > STAGE.height + radius)
    return
  context.globalAlpha = alpha
  context.drawImage(image, x - radius, y - radius, radius * 2, radius * 2)
}

/** `scale` = canvas pixels per stage unit */
export function paintSky(context: CanvasRenderingContext2D, camera: SkyCamera, scale: number) {
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.globalCompositeOperation = 'source-over'
  context.globalAlpha = 1
  const background = paintHaze(camera)
  context.drawImage(background, 0, 0, background.width / HAZE_SCALE, background.height / HAZE_SCALE)

  context.globalCompositeOperation = 'lighter'
  for (const speck of dust) {
    const { x, y } = project(speck.x, speck.y, camera, speck.depth)
    if (x < 0 || y < 0 || x > STAGE.width || y > STAGE.height)
      continue
    context.globalAlpha = speck.alpha
    context.fillStyle = `rgb(${speck.color})`
    context.fillRect(x, y, speck.size, speck.size)
  }

  for (const halo of halos) {
    const { x, y } = project(halo.x, halo.y, camera)
    drawSpot(context, spot(HAZE_BLUE, 'haze'), x, y, 26 * camera.zoom ** 0.8, halo.alpha)
  }

  const growth = camera.zoom ** SIZE_BY_ZOOM
  /** The bright centre of a star spot covers about a sixth of its radius */
  const glow = 5.5
  for (const star of stars) {
    const { x, y } = project(star.x, star.y, camera, star.depth)
    drawSpot(context, spot(star.color, 'star'), x, y, star.size * growth * glow, star.alpha)
  }
}
