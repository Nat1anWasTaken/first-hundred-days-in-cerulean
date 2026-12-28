import type { StopId } from '../shared/timelineLayout'
import { TIMELINE } from '../../../data/timeline'
import { STAGE } from '../../stage/layout'
import { AXIS } from '../shared/timeAxis'
import { isAbove, STOP, stopPositions } from '../shared/timelineLayout'
import { zoomIntoTransform } from '../shared/zoomInto'

/** Size of an earlier slide when it sits on the time line */
const THUMBNAIL_SCALE = 0.17

function thumbnailOrigin(id: StopId) {
  const order = TIMELINE.findIndex(node => node.id === id)
  const height = STAGE.height * THUMBNAIL_SCALE
  return {
    // The slide's own left margin lines up with the stop
    x: stopPositions(false)[order] - AXIS.x * THUMBNAIL_SCALE,
    y: isAbove(order) ? AXIS.y - STOP.leader - height : AXIS.y + STOP.leader,
  }
}

export function thumbnailTransform(id: StopId) {
  const { x, y } = thumbnailOrigin(id)
  return `translate(${x} ${y}) scale(${THUMBNAIL_SCALE})`
}

/**
 * Pulls the camera back from the midterm slide to the whole time line.
 * 0 = its thumbnail fills the stage exactly, 1 = time line at normal size.
 */
export function pullBackTransform(progress: number) {
  return zoomIntoTransform(thumbnailOrigin('midterm'), THUMBNAIL_SCALE, 1 - progress)
}
