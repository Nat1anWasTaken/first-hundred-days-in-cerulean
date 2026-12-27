import type { Ref } from 'vue'
import type { Ease } from './motion'
import type { SceneMotion } from './useScene'
import { onUnmounted, shallowRef, toValue, watch } from 'vue'
import { DURATION, easeInOut } from './motion'
import { useSceneMotion } from './useScene'

/** A number, a list of numbers, or an object of numbers */
export type Tweenable = number | number[] | { [key: string]: number }

export interface TweenOptions {
  duration?: number
  /** Only applied when stepping forwards */
  delay?: number
  ease?: Ease
  /** Defaults to the surrounding scene */
  motion?: SceneMotion
}

/** Follows `source`, moving smoothly to each new value while the scene is animated. */
export function useTween<T extends Tweenable>(
  source: Ref<T> | (() => T),
  options: TweenOptions = {},
): Readonly<Ref<T>> {
  const { duration = DURATION.base, delay = 0, ease = easeInOut } = options
  const { animated, forward } = options.motion ?? useSceneMotion()

  const current = shallowRef(toValue(source)) as Ref<T>
  let target = current.value
  let frame = 0

  watch(source, (to) => {
    // Sources are often new objects with the same numbers; do not start over
    if (animated.value && isSame(target, to))
      return
    target = to
    cancelAnimationFrame(frame)
    const from = current.value
    if (!animated.value) {
      current.value = to
      return
    }
    // Values that are new in `to` have to exist from the first frame on
    current.value = interpolate(from, to, 0)
    const wait = forward.value ? delay : 0
    const start = performance.now() + wait
    const tick = (now: number) => {
      const progress = Math.min(Math.max((now - start) / duration, 0), 1)
      current.value = progress === 1 ? to : interpolate(from, to, ease(progress))
      if (progress < 1)
        frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  })

  onUnmounted(() => cancelAnimationFrame(frame))

  return current
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function interpolate<T extends Tweenable>(from: T, to: T, t: number): T {
  if (typeof to === 'number')
    return lerp(from as number, to, t) as T
  if (Array.isArray(to))
    return to.map((value, i) => lerp((from as number[])[i] ?? value, value, t)) as T
  const start = from as Record<string, number>
  return Object.fromEntries(
    Object.entries(to).map(([key, value]) => [key, lerp(start[key] ?? value, value, t)]),
  ) as T
}

function isSame(a: Tweenable, b: Tweenable) {
  return a === b || JSON.stringify(a) === JSON.stringify(b)
}
