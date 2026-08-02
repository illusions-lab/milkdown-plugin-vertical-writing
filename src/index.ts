import { rootCtx } from '@milkdown/core'
import type { MilkdownPlugin } from '@milkdown/ctx'

export type WritingMode = 'horizontal-tb' | 'vertical-rl' | 'vertical-lr'

export interface VerticalWritingOptions {
  mode?: WritingMode
  manuscriptGrid?: boolean
}

const validModes: WritingMode[] = ['horizontal-tb', 'vertical-rl', 'vertical-lr']

export function setWritingMode(root: HTMLElement, mode: WritingMode): void {
  root.dataset.writingMode = mode
}

export function verticalWriting(options: VerticalWritingOptions = {}): MilkdownPlugin[] {
  const mode = options.mode ?? 'horizontal-tb'
  if (!validModes.includes(mode)) throw new Error(`Unsupported writing mode: ${mode}`)

  const plugin: MilkdownPlugin = (ctx) => {
    const root = ctx.get(rootCtx)
    if (!(root instanceof HTMLElement)) throw new Error('Milkdown root must be an HTMLElement')
    root.classList.add('milkdown-vertical-writing')
    setWritingMode(root, mode)
    root.dataset.manuscriptGrid = String(options.manuscriptGrid ?? false)

    return () => {
      root.classList.remove('milkdown-vertical-writing')
      delete root.dataset.writingMode
      delete root.dataset.manuscriptGrid
    }
  }

  return [plugin]
}
