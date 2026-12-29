import { useNav } from '@slidev/client'
import { nextTick, onUnmounted, shallowRef, watch } from 'vue'
import { SLIDE_CHANGE } from './motion'

/**
 * Plays every slide change with the transition `deck`, the default. Which one
 * it is follows from the two slides:
 *
 * - Door: the next slide opens out of a card on this one, or this slide closes
 *   back into its card on the next one. A card is an element with
 *   `data-door="read"`, and a slide belongs to it with `inside: read` in its
 *   frontmatter. This is how the talk enters and leaves the question map.
 * - Morph: elements with the same `data-morph` on both slides travel from the
 *   old place to the new one while everything else fades. They have to look the
 *   same on both slides and must not have a `transform` of their own.
 * - Otherwise the old content fades out and the new one fades in.
 *
 * Jumps and "reduce motion" always fade. All of it plays backwards as well.
 * Slides that share one scene use `transition: cut`, because the scene itself
 * moves on. As in Slidev, `transition` belongs to the change after its slide.
 */

/** The map being entered and the card the last slide closes into, until it has */
export const arrival = shallowRef<{ no: number, door: string }>()

const EASE = {
  out: 'cubic-bezier(0.4, 0, 1, 1)',
  in: 'cubic-bezier(0, 0, 0.2, 1)',
  move: 'cubic-bezier(0.5, 0, 0.15, 1)',
}
/** How far the content drifts in the direction of the talk while it fades */
const DRIFT = 14
/** The map comes a little closer while one of its cards opens */
const APPROACH = 1.12
/** Outline and corners of an open card, as large as on the map */
const CARD = { ring: 4, radius: 5 }

export function useSlideChange() {
  const { currentSlideNo, slides, isPrintMode } = useNav()

  const frontmatter = (no: number) => slides.value[no - 1]?.meta.slide?.frontmatter ?? {}
  const pageOf = (no: number) => document.querySelector<HTMLElement>(`#slideshow > [data-slidev-no="${no}"]`)

  let animations: Animation[] = []
  let raised: HTMLElement | undefined
  let endTimer: ReturnType<typeof setTimeout> | undefined
  let arrivalTimer: ReturnType<typeof setTimeout> | undefined

  document.documentElement.style.setProperty('--deck-hold', `${SLIDE_CHANGE.hold}ms`)

  function stop() {
    clearTimeout(endTimer)
    animations.forEach(animation => animation.cancel())
    animations = []
    raised?.style.removeProperty('z-index')
    raised = undefined
  }

  function animate(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
    animations.push(el.animate(frames, { fill: 'both', ...options }))
  }

  const fadeOut = (el: Element) => animate(el, [{ offset: 1, opacity: 0 }], { duration: SLIDE_CHANGE.leave, easing: EASE.out })
  const fadeIn = (el: Element, delay: number) => animate(el, [{ offset: 0, opacity: 0 }], { duration: SLIDE_CHANGE.enter, delay, easing: EASE.in })

  /** `card` grows to the whole slide, or the whole slide shrinks to `card` */
  function playDoor(content: HTMLElement, map: HTMLElement, card: Element, opens: boolean) {
    const slide = content.getBoundingClientRect()
    const rect = card.getBoundingClientRect()
    const zoom = slide.width / content.offsetWidth
    const x = (rect.left - slide.left) / zoom
    const y = (rect.top - slide.top) / zoom
    const [width, height] = [rect.width / slide.width, rect.height / slide.height]
    const color = getComputedStyle(card).getPropertyValue('--door-color') || 'var(--google-blue)'

    const direction = opens ? 'normal' : 'reverse'
    // Reversed animations also reverse their easing, so closing gets the mirrored curve
    const easing = opens ? EASE.move : 'cubic-bezier(0.85, 0, 0.5, 1)'
    const options = { duration: SLIDE_CHANGE.door, direction, easing } as const

    animate(content, [
      {
        transform: `translate(${x}px, ${y}px) scale(${width}, ${height})`,
        transformOrigin: '0 0',
        borderRadius: `${CARD.radius / width}px`,
        boxShadow: `0 0 0 ${CARD.ring / width}px ${color}`,
      },
      { transform: 'none', transformOrigin: '0 0', borderRadius: '0px', boxShadow: `0 0 0 0 ${color}` },
    ], options)
    // The picture on the card and the slide inside it dissolve into each other
    animate(content, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }], { ...options, easing: 'linear' })

    const center = `${x + rect.width / zoom / 2}px ${y + rect.height / zoom / 2}px`
    animate(map, [
      { transform: 'none', transformOrigin: center },
      { transform: `scale(${APPROACH})`, transformOrigin: center },
    ], options)
    animate(map, [{ opacity: 1 }, { opacity: 0, offset: 0.7 }, { opacity: 0 }], { ...options, easing: 'linear' })
  }

  function playMorph(from: HTMLElement, to: HTMLElement, pairs: [Element, Element][]) {
    // Measure everything first; the animations below change the boxes
    const moves = pairs.map(([before, after]) => ({ before, after, transform: placeOver(after, before) }))
    const restBefore = restOf(from, pairs.map(([before]) => before))
    const restAfter = restOf(to, pairs.map(([, after]) => after))

    // The old slide is on top and must not cover the travelling elements
    animate(from, [{ backgroundColor: 'transparent' }, { backgroundColor: 'transparent' }], { duration: 1 })
    restBefore.forEach(fadeOut)
    restAfter.forEach(el => fadeIn(el, SLIDE_CHANGE.leave + 80))
    for (const { before, after, transform } of moves) {
      animate(before, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 })
      animate(after, [{ transform }, { transform: 'none' }], { duration: SLIDE_CHANGE.morph, easing: EASE.move })
    }
  }

  function playFade(from: HTMLElement, to: HTMLElement, drift: number) {
    fadeOut(from)
    fadeIn(to, SLIDE_CHANGE.leave / 2)
    if (!drift)
      return
    animate(from, [{ transform: 'none' }, { transform: `translateX(${-drift}px)` }], { duration: SLIDE_CHANGE.leave, easing: EASE.out })
    animate(to, [{ transform: `translateX(${drift}px)` }, { transform: 'none' }], { duration: SLIDE_CHANGE.enter, delay: SLIDE_CHANGE.leave / 2, easing: EASE.in })
  }

  function play(toNo: number, fromNo: number) {
    stop()
    const [fromPage, toPage] = [pageOf(fromNo), pageOf(toNo)]
    // When clicking fast, a slide from the change before can still be rendered
    for (const page of document.querySelectorAll<HTMLElement>('#slideshow > [data-slidev-no]'))
      page.style.visibility = page === fromPage || page === toPage ? '' : 'hidden'

    const isNeighbour = Math.abs(toNo - fromNo) === 1
    if (isNeighbour && frontmatter(Math.min(toNo, fromNo)).transition === 'cut')
      return
    const from = fromPage?.querySelector<HTMLElement>('.slidev-layout')
    const to = toPage?.querySelector<HTMLElement>('.slidev-layout')
    // Without a rendered old slide there is nothing to move on from
    if (!from?.offsetWidth || !to?.offsetWidth)
      return

    // The number changes in place
    fromPage!.querySelectorAll('.deck-page-number').forEach(el => animate(el, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 }))

    const canMove = isNeighbour && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const cardAhead = canMove && findCard(to, frontmatter(fromNo).inside)
    const cardBehind = canMove && findCard(from, frontmatter(toNo).inside)
    const pairs = canMove ? findPairs(from, to) : []

    raised = cardBehind ? toPage! : fromPage!
    raised.style.zIndex = '1'
    if (cardAhead)
      playDoor(from, to, cardAhead, false)
    else if (cardBehind)
      playDoor(to, from, cardBehind, true)
    else if (pairs.length)
      playMorph(from, to, pairs)
    else
      playFade(from, to, canMove ? Math.sign(toNo - fromNo) * DRIFT : 0)
    endTimer = setTimeout(stop, SLIDE_CHANGE.hold + 50)
  }

  // Before the new slide is rendered, so that the map never shows a wrong card
  watch(currentSlideNo, (to, from) => {
    if (isPrintMode.value)
      return
    clearTimeout(arrivalTimer)
    const door = frontmatter(from).inside
    arrival.value = door && Math.abs(to - from) === 1 && !frontmatter(to).inside ? { no: to, door } : undefined
    if (arrival.value)
      arrivalTimer = setTimeout(() => arrival.value = undefined, SLIDE_CHANGE.door)
    // Both slides are rendered after the next flush, still before the next frame
    nextTick(() => play(to, from))
  }, { flush: 'sync' })

  onUnmounted(() => {
    stop()
    clearTimeout(arrivalTimer)
  })
}

const findCard = (slide: HTMLElement, door?: string) =>
  door ? slide.querySelector(`[data-door="${door}"]`) : null

/** Elements with the same `data-morph` that can be seen on both slides */
function findPairs(from: HTMLElement, to: HTMLElement) {
  const visible = (slide: HTMLElement) => new Map(
    [...slide.querySelectorAll('[data-morph]')]
      .filter(el => isVisible(el, slide))
      .map(el => [el.getAttribute('data-morph')!, el]),
  )
  const after = visible(to)
  return [...visible(from)].flatMap(([key, el]) => after.has(key) ? [[el, after.get(key)!] as [Element, Element]] : [])
}

function isVisible(el: Element, slide: HTMLElement) {
  for (let node: Element | null = el; node && node !== slide; node = node.parentElement) {
    if (Number(getComputedStyle(node).opacity) < 0.5)
      return false
  }
  return el.getBoundingClientRect().width > 0
}

/** Everything on the slide except `kept`, in as few elements as possible */
function restOf(root: Element, kept: Element[]): Element[] {
  return [...root.children].flatMap((child) => {
    if (kept.includes(child))
      return []
    return kept.some(el => child.contains(el)) ? restOf(child, kept) : [child]
  })
}

/** The transform that puts `el` where `target` is; text keeps its proportions */
function placeOver(el: Element, target: Element) {
  const from = target.getBoundingClientRect()
  const to = el.getBoundingClientRect()
  const ownWidth = el instanceof SVGGraphicsElement ? el.getBBox().width : (el as HTMLElement).offsetWidth
  const zoom = to.width / ownWidth
  const isText = el instanceof SVGTextElement
  const scaleY = from.height / to.height
  const scaleX = isText ? scaleY : from.width / to.width
  const x = from.left + (from.width - to.width * scaleX) / 2 - to.left
  const y = from.top - to.top
  return `translate(${x / zoom}px, ${y / zoom}px) scale(${scaleX}, ${scaleY})`
}
