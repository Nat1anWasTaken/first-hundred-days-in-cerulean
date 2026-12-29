import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { TweenOptions, Tweenable } from './useTween'
import { useNav, useSlideContext } from '@slidev/client'
import { computed, inject, onMounted, onUnmounted, provide, ref, shallowRef, watch } from 'vue'
import { SLIDE_CHANGE } from './motion'
import { useTween } from './useTween'

/**
 * A scene is one continuous picture that moves through a list of named steps.
 *
 * Each click advances one step. A scene may span several slides: every slide
 * shows a range of the same list (`<MyScene from="a" to="c" />`). When a slide
 * is entered from its neighbour, the scene first appears in the state just
 * outside its own range and then animates into it, so a slide change looks the
 * same as a click. A step no slide rests on (a "prelude") can therefore be used
 * to repeat the last picture of a different scene and move on from there.
 */
export interface SceneMotion {
  /** False while the scene must jump to a state without animating */
  animated: Readonly<Ref<boolean>>
  /** False when the presenter steps backwards; delays are skipped then */
  forward: Readonly<Ref<boolean>>
}

export interface SceneRange {
  from?: string
  to?: string
}

export interface Scene<S extends string> extends SceneMotion {
  /** Name of the current step */
  step: ComputedRef<S>
  index: Readonly<Ref<number>>
  /** Is this exactly the current step? */
  at: (...steps: S[]) => boolean
  /** Has this step been reached? */
  since: (step: S) => boolean
  /** Is the current step within `from`..`to`, both included? */
  within: (from: S, to: S) => boolean
  /** Value of the latest listed step that has been reached */
  keyframes: <T>(frames: Partial<Record<S, T>>) => ComputedRef<T>
  /** Same as `keyframes`, moving smoothly between numeric values */
  tween: <T extends Tweenable>(frames: Partial<Record<S, T>>, options?: TweenOptions) => Readonly<Ref<T>>
  /**
   * Splits one step into timed parts. Returns how many of `times` (ms) have
   * passed since `step` started. Jumps to the end when not animating forwards.
   */
  beats: (step: S, times: number[]) => Readonly<Ref<number>>
}

const sceneKey: InjectionKey<SceneMotion> = Symbol('scene')

const still: SceneMotion = { animated: ref(false), forward: ref(true) }

/** Motion state of the surrounding scene, for shared visual components */
export function useSceneMotion(): SceneMotion {
  return inject(sceneKey, still)
}

/** Keep a slide's last picture this long after leaving, for fading transitions */
const PARK_DELAY = SLIDE_CHANGE.hold + 50

export function useScene<const S extends string>(steps: readonly S[], range: SceneRange = {}): Scene<S> {
  const { $clicksContext, $clicks, $nav, $page, $renderContext } = useSlideContext()

  const indexOf = (name: string) => {
    const i = steps.indexOf(name as S)
    if (i < 0)
      throw new Error(`Unknown step "${name}". Known steps: ${steps.join(', ')}`)
    return i
  }

  const first = range.from ? indexOf(range.from) : 0
  const last = range.to ? indexOf(range.to) : steps.length - 1

  // Tells Slidev how many clicks this slide has
  const clicksKey = `scene-${steps[first]}`
  $clicksContext.register(clicksKey, { max: last - first, delta: 0 })
  onUnmounted(() => $clicksContext.unregister(clicksKey))

  const target = computed(() => first + Math.min($clicks.value, last - first))

  // Overview, "next slide" preview and exports show one fixed state
  const isLive = ['slide', 'presenter'].includes($renderContext.value) && !useNav().isPrintMode.value
  const currentNo = computed(() => $nav.value.currentSlideNo)
  const isActive = computed(() => !isLive || currentNo.value === $page.value)

  /** Neighbouring state in which an inactive slide waits */
  const parked = () => currentNo.value < $page.value
    ? Math.max(first - 1, 0)
    : Math.min(last + 1, steps.length - 1)

  const index = shallowRef(isActive.value ? target.value : parked())
  const animated = ref(false)
  const forward = ref(true)

  // The click count is only known once the slide is mounted. Until then a deep
  // link to a later click looks like a step and must not animate.
  let isReady = false
  onMounted(() => requestAnimationFrame(() => isReady = true))

  let parkTimer: ReturnType<typeof setTimeout> | undefined
  let frame = 0

  function jump(to: number) {
    animated.value = false
    index.value = to
  }

  function move(to: number) {
    if (to === index.value)
      return
    forward.value = to > index.value
    animated.value = Math.abs(to - index.value) === 1
    index.value = to
  }

  /**
   * While a slide is being entered its click count is not reliable yet: the
   * page number changes slightly before it.
   */
  let entering: 'from-neighbour' | 'by-jump' | undefined

  watch(currentNo, (no, previousNo) => {
    clearTimeout(parkTimer)
    cancelAnimationFrame(frame)
    entering = undefined
    if (!isLive)
      return
    if (no !== $page.value) {
      // Keep the last picture while the slide may still be fading out
      if (previousNo === $page.value)
        parkTimer = setTimeout(() => jump(parked()), PARK_DELAY)
      else
        jump(parked())
      return
    }
    entering = Math.abs(no - previousNo) === 1 ? 'from-neighbour' : 'by-jump'
    if (entering === 'by-jump')
      jump(target.value)
    // Paint the neighbouring state once, then animate out of it
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const isAtEdge = target.value === (previousNo < no ? first : last)
        const animates = entering === 'from-neighbour' && isAtEdge
        entering = undefined
        animates ? move(target.value) : jump(target.value)
      })
    })
  }, { flush: 'sync' })

  watch(target, (to) => {
    if (!isActive.value)
      return
    if (!isLive || !isReady || entering === 'by-jump')
      jump(to)
    else if (!entering)
      move(to)
  })

  onUnmounted(() => {
    clearTimeout(parkTimer)
    cancelAnimationFrame(frame)
  })

  provide(sceneKey, { animated, forward })
  const motion: SceneMotion = { animated, forward }

  const since = (step: S) => index.value >= indexOf(step)

  function keyframes<T>(frames: Partial<Record<S, T>>) {
    const sorted = (Object.keys(frames) as S[])
      .map(name => ({ at: indexOf(name), value: frames[name] as T }))
      .sort((a, b) => a.at - b.at)
    return computed(() => {
      let value = sorted[0].value
      for (const keyframe of sorted) {
        if (keyframe.at <= index.value)
          value = keyframe.value
      }
      return value
    })
  }

  function beats(step: S, times: number[]) {
    const at = indexOf(step)
    const passed = ref(index.value >= at ? times.length : 0)
    let timers: ReturnType<typeof setTimeout>[] = []
    const clear = () => {
      timers.forEach(clearTimeout)
      timers = []
    }
    watch(index, (to) => {
      clear()
      if (to === at && animated.value && forward.value) {
        passed.value = 0
        timers = times.map((time, i) => setTimeout(() => passed.value = i + 1, time))
      }
      else {
        passed.value = to >= at ? times.length : 0
      }
    }, { flush: 'sync' })
    onUnmounted(clear)
    return passed
  }

  return {
    ...motion,
    index,
    step: computed(() => steps[index.value]),
    at: (...names) => names.some(name => indexOf(name) === index.value),
    since,
    within: (from, to) => since(from) && index.value <= indexOf(to),
    keyframes,
    tween: (frames, options) => useTween(keyframes(frames), { ...options, motion }),
    beats,
  }
}
