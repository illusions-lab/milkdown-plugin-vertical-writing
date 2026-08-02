import { describe, expect, it } from 'vitest'

import {
  canScrollVertically,
  readLogicalScrollProgress,
  shouldHandleVerticalWheel,
  verticalWheelDelta,
  wheelDeltaToPixels,
  writeLogicalScrollProgress,
  type WritingMode,
} from './scroll'

const createScroller = (overrides: Partial<{
  scrollLeft: number
  scrollTop: number
  scrollWidth: number
  scrollHeight: number
  clientWidth: number
  clientHeight: number
}> = {}) => ({
  scrollLeft: 0,
  scrollTop: 0,
  scrollWidth: 1200,
  scrollHeight: 1200,
  clientWidth: 200,
  clientHeight: 200,
  ...overrides,
})

describe('logical scroll progress', () => {
  it.each([
    ['horizontal-tb', { scrollTop: 300 }, 0.3],
    ['vertical-lr', { scrollLeft: 300 }, 0.3],
    ['vertical-rl', { scrollLeft: -300 }, 0.3],
  ] satisfies [WritingMode, { scrollLeft?: number; scrollTop?: number }, number][])(
    'reads document-order progress in %s',
    (mode, position, expected) => {
      expect(readLogicalScrollProgress(createScroller(position), mode)).toBe(expected)
    },
  )

  it('treats the vertical-rl right edge as the document start', () => {
    expect(readLogicalScrollProgress(createScroller({ scrollLeft: 0 }), 'vertical-rl')).toBe(0)
  })

  it('clamps browser overscroll outside the document', () => {
    expect(readLogicalScrollProgress(createScroller({ scrollLeft: 20 }), 'vertical-rl')).toBe(0)
    expect(readLogicalScrollProgress(createScroller({ scrollLeft: -1020 }), 'vertical-rl')).toBe(1)
    expect(readLogicalScrollProgress(createScroller({ scrollLeft: -20 }), 'vertical-lr')).toBe(0)
    expect(readLogicalScrollProgress(createScroller({ scrollLeft: 1020 }), 'vertical-lr')).toBe(1)
  })

  it.each(['horizontal-tb', 'vertical-lr', 'vertical-rl'] satisfies WritingMode[])(
    'round-trips progress in %s',
    (mode) => {
      const scroller = createScroller()
      writeLogicalScrollProgress(scroller, mode, 0.3)
      expect(readLogicalScrollProgress(scroller, mode)).toBe(0.3)
    },
  )

  it('writes vertical-rl progress into the negative scrollLeft range', () => {
    const scroller = createScroller()
    writeLogicalScrollProgress(scroller, 'vertical-rl', 0.3)
    expect(scroller.scrollLeft).toBe(-300)
  })

  it('returns the document start when there is no overflow', () => {
    const scroller = createScroller({ scrollWidth: 200, scrollHeight: 200 })
    expect(readLogicalScrollProgress(scroller, 'horizontal-tb')).toBe(0)
    expect(readLogicalScrollProgress(scroller, 'vertical-rl')).toBe(0)
    expect(readLogicalScrollProgress(scroller, 'vertical-lr')).toBe(0)
  })
})

describe('vertical wheel coordinates', () => {
  it('maps only vertical-mode gestures whose vertical axis is dominant', () => {
    expect(shouldHandleVerticalWheel('vertical-rl', 1, 40)).toBe(true)
    expect(shouldHandleVerticalWheel('vertical-lr', 1, 40)).toBe(true)
    expect(shouldHandleVerticalWheel('vertical-rl', 40, 1)).toBe(false)
    expect(shouldHandleVerticalWheel('vertical-rl', 40, 40)).toBe(false)
    expect(shouldHandleVerticalWheel('horizontal-tb', 0, 40)).toBe(false)
  })

  it('moves forward in the physical direction of each vertical mode', () => {
    expect(verticalWheelDelta('vertical-rl', 40)).toBe(-40)
    expect(verticalWheelDelta('vertical-lr', 40)).toBe(40)
  })

  it('normalizes pixel, line, and page wheel deltas', () => {
    expect(wheelDeltaToPixels(3, 0, 20, 600)).toBe(3)
    expect(wheelDeltaToPixels(3, 1, 20, 600)).toBe(60)
    expect(wheelDeltaToPixels(1, 2, 20, 600)).toBe(600)
  })

  it('lets a nested vertical scroller consume deltas until it reaches an edge', () => {
    const scroller = { scrollTop: 50, scrollHeight: 300, clientHeight: 100 }

    expect(canScrollVertically(scroller, -10)).toBe(true)
    expect(canScrollVertically(scroller, 10)).toBe(true)
    expect(canScrollVertically({ ...scroller, scrollTop: 0 }, -10)).toBe(false)
    expect(canScrollVertically({ ...scroller, scrollTop: 200 }, 10)).toBe(false)
    expect(canScrollVertically({ ...scroller, scrollHeight: 100 }, 10)).toBe(false)
  })
})
