import { describe, expect, it, vi } from 'vitest'

import {
  changeWritingMode,
  verticalWriting,
  writingModeCtx,
} from './index'

describe('verticalWriting public API', () => {
  it('returns a Milkdown plugin with default options', () => {
    expect(verticalWriting()).toHaveLength(1)
  })

  it('accepts every supported writing mode', () => {
    expect(verticalWriting({ mode: 'horizontal-tb' })).toHaveLength(1)
    expect(verticalWriting({ mode: 'vertical-rl' })).toHaveLength(1)
    expect(verticalWriting({ mode: 'vertical-lr' })).toHaveLength(1)
  })

  it('rejects invalid values received from JavaScript', () => {
    expect(() => verticalWriting({ mode: 'sideways' as never })).toThrow('Invalid writing mode')
  })

  it('provides actions for hot switching', () => {
    const set = vi.fn()
    const ctx = { set } as never

    changeWritingMode('vertical-rl')(ctx)

    expect(set).toHaveBeenCalledWith(writingModeCtx, 'vertical-rl')
  })
})
