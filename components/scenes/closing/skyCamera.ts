import type { Ease } from '../../../composables/motion'
import { SKY_STOPS } from '../../../data/starfield'
import { STAGE } from '../../stage/layout'

/** One camera above one fixed sky. It never turns or pans, it only pulls back. */
export interface SkyCamera {
  /** Magnification compared with the final panorama */
  zoom: number
  /** Stops reached so far, with fractions while the camera moves: 0 … 3 */
  progress: number
}

/** Camera between the stops; the zoom changes by a constant factor, not amount */
export function skyCamera(progress: number): SkyCamera {
  const from = Math.min(Math.floor(progress), SKY_STOPS.length - 2)
  const t = progress - from
  return { progress, zoom: SKY_STOPS[from].zoom ** (1 - t) * SKY_STOPS[from + 1].zoom ** t }
}

/**
 * Panorama position → screen. `depth` is 1 for the clusters; smaller values are
 * further away and move less when the camera pulls back.
 */
export function project(x: number, y: number, camera: SkyCamera, depth = 1) {
  const k = camera.zoom ** depth
  return {
    x: STAGE.width / 2 + (x - STAGE.width / 2) * k,
    y: STAGE.height / 2 + (y - STAGE.height / 2) * k,
  }
}

/** Gentle start, long deceleration */
export const settle: Ease = t => 1 - (1 - t ** 1.6) ** 3
