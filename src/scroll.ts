export type WritingMode = 'horizontal-tb' | 'vertical-rl' | 'vertical-lr'

interface ScrollPort {
  scrollLeft: number
  scrollTop: number
  readonly scrollWidth: number
  readonly scrollHeight: number
  readonly clientWidth: number
  readonly clientHeight: number
}

interface VerticalScrollPort {
  readonly scrollTop: number
  readonly scrollHeight: number
  readonly clientHeight: number
}

const clampProgress = (progress: number): number => Math.max(0, Math.min(1, progress))

/**
 * Convert physical browser scroll coordinates into document-order progress.
 *
 * Progress always starts at 0 and ends at 1. In vertical-rl the block axis
 * grows towards the physical left, so its scrollLeft range is 0 to -range.
 */
export function readLogicalScrollProgress(scroller: ScrollPort, mode: WritingMode): number {
  if (mode === 'horizontal-tb') {
    const range = scroller.scrollHeight - scroller.clientHeight
    return range > 0 ? clampProgress(scroller.scrollTop / range) : 0
  }

  const range = scroller.scrollWidth - scroller.clientWidth
  if (range <= 0) return 0

  const logicalOffset = mode === 'vertical-rl' ? -scroller.scrollLeft : scroller.scrollLeft
  return clampProgress(logicalOffset / range)
}

/** Write document-order progress using the target writing mode's coordinates. */
export function writeLogicalScrollProgress(
  scroller: ScrollPort,
  mode: WritingMode,
  progress: number,
): void {
  const logicalProgress = clampProgress(progress)

  if (mode === 'horizontal-tb') {
    const range = scroller.scrollHeight - scroller.clientHeight
    if (range > 0) scroller.scrollTop = logicalProgress * range
    return
  }

  const range = scroller.scrollWidth - scroller.clientWidth
  if (range <= 0) return

  const logicalOffset = logicalProgress * range
  scroller.scrollLeft = mode === 'vertical-rl' ? -logicalOffset : logicalOffset
}

/** Convert a forward wheel delta into the target mode's physical x direction. */
export function verticalWheelDelta(mode: Exclude<WritingMode, 'horizontal-tb'>, delta: number): number {
  return mode === 'vertical-rl' ? -delta : delta
}

/** Let the dominant physical axis decide between native and mapped scrolling. */
export function shouldHandleVerticalWheel(
  mode: WritingMode,
  deltaX: number,
  deltaY: number,
): mode is Exclude<WritingMode, 'horizontal-tb'> {
  return mode !== 'horizontal-tb' && deltaY !== 0 && Math.abs(deltaY) > Math.abs(deltaX)
}

/** Return whether a nested scroll port can consume a vertical wheel delta. */
export function canScrollVertically(scroller: VerticalScrollPort, delta: number): boolean {
  const range = scroller.scrollHeight - scroller.clientHeight
  if (range <= 0 || delta === 0) return false
  if (delta < 0) return scroller.scrollTop > 0
  return scroller.scrollTop < range
}

/** Normalize WheelEvent deltas to CSS pixels across browser delta modes. */
export function wheelDeltaToPixels(
  delta: number,
  deltaMode: number,
  lineSize: number,
  pageSize: number,
): number {
  if (deltaMode === 1) return delta * lineSize
  if (deltaMode === 2) return delta * pageSize
  return delta
}
