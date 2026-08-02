import { describe, expect, it, vi } from 'vitest'

import {
  changeManuscriptGrid,
  changeWritingMode,
  manuscriptGridCtx,
  verticalWriting,
  writingModeCtx,
} from './index'

describe('verticalWriting public API', () => {
  it('returns a Milkdown plugin with default options', () => {
    expect(verticalWriting()).toHaveLength(1)
  })

  it('accepts every supported writing mode and manuscript grid option', () => {
    expect(verticalWriting({ mode: 'horizontal-tb', manuscriptGrid: false })).toHaveLength(1)
    expect(verticalWriting({ mode: 'vertical-rl', manuscriptGrid: true })).toHaveLength(1)
    expect(verticalWriting({ mode: 'vertical-lr' })).toHaveLength(1)
  })

  it('rejects invalid values received from JavaScript', () => {
    expect(() => verticalWriting({ mode: 'sideways' as never })).toThrow('Invalid writing mode')
    expect(() => verticalWriting({ manuscriptGrid: 'yes' as never })).toThrow(
      'manuscriptGrid option must be a boolean',
    )
  })

  it('provides actions for hot switching', () => {
    const set = vi.fn()
    const ctx = { set } as never

    changeWritingMode('vertical-rl')(ctx)
    changeManuscriptGrid(true)(ctx)

    expect(set).toHaveBeenNthCalledWith(1, writingModeCtx, 'vertical-rl')
    expect(set).toHaveBeenNthCalledWith(2, manuscriptGridCtx, true)
  })
})
