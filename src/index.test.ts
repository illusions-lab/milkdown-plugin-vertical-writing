import { describe, expect, it, vi } from 'vitest'

import {
  changeLineLength,
  changeWritingMode,
  lineLengthCtx,
  setLineLength,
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
    expect(() => verticalWriting({ lineLength: 0 })).toThrow('Invalid line length')
    expect(() => verticalWriting({ lineLength: 20.5 })).toThrow('Invalid line length')
  })

  it('provides actions for hot switching', () => {
    const set = vi.fn()
    const ctx = { set } as never

    changeWritingMode('vertical-rl')(ctx)

    expect(set).toHaveBeenCalledWith(writingModeCtx, 'vertical-rl')
  })

  it('provides an action for changing and removing the line-length limit', () => {
    const set = vi.fn()
    const ctx = { set } as never

    changeLineLength(40)(ctx)
    changeLineLength(null)(ctx)

    expect(set).toHaveBeenNthCalledWith(1, lineLengthCtx, 40)
    expect(set).toHaveBeenNthCalledWith(2, lineLengthCtx, null)
    expect(() => changeLineLength(Number.NaN)).toThrow('Invalid line length')
  })

  it('writes and removes the line-length presentation state', () => {
    const properties = new Map<string, string>()
    const root = {
      dataset: {} as Record<string, string>,
      style: {
        setProperty: (name: string, value: string) => properties.set(name, value),
        removeProperty: (name: string) => properties.delete(name),
        getPropertyValue: (name: string) => properties.get(name) ?? '',
      },
    } as unknown as HTMLElement

    setLineLength(root, 40)
    expect(root.dataset.lineLength).toBe('40')
    expect(root.style.getPropertyValue('--milkdown-vertical-writing-line-length')).toBe('40')

    setLineLength(root, null)
    expect(root.dataset.lineLength).toBeUndefined()
    expect(root.style.getPropertyValue('--milkdown-vertical-writing-line-length')).toBe('')
  })
})
