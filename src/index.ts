import { editorViewCtx, EditorViewReady, rootDOMCtx } from '@milkdown/core'
import { createSlice, type Ctx, type MilkdownPlugin } from '@milkdown/ctx'
import {
  readLogicalScrollProgress,
  shouldHandleVerticalWheel,
  verticalWheelDelta,
  wheelDeltaToPixels,
  writeLogicalScrollProgress,
  type WritingMode,
} from './scroll'

export type { WritingMode } from './scroll'

export interface VerticalWritingOptions {
  /** CSS writing mode applied to the Milkdown root. Defaults to `horizontal-tb`. */
  readonly mode?: WritingMode
  /** Maximum line length in full-width ideographic character advances. */
  readonly lineLength?: number
}

/** The current writing mode. Update it through `editor.action` for hot switching. */
export const writingModeCtx = createSlice<WritingMode>('horizontal-tb', 'writingMode')

/** The current line-length limit, or `null` when lines are unconstrained. */
export const lineLengthCtx = createSlice<number | null>(null, 'verticalWritingLineLength')

const writingModes: readonly WritingMode[] = ['horizontal-tb', 'vertical-rl', 'vertical-lr']

function validateWritingMode(mode: WritingMode): WritingMode {
  if (!writingModes.includes(mode as WritingMode)) {
    throw new TypeError(`Invalid writing mode: ${String(mode)}`)
  }
  return mode
}

function validateLineLength(lineLength: number | null): number | null {
  if (lineLength !== null && (!Number.isInteger(lineLength) || lineLength <= 0)) {
    throw new TypeError(`Invalid line length: ${String(lineLength)}`)
  }
  return lineLength
}

export function setWritingMode(root: HTMLElement, mode: WritingMode): void {
  root.dataset.writingMode = mode
}

export function setLineLength(root: HTMLElement, lineLength: number | null): void {
  if (lineLength === null) {
    delete root.dataset.lineLength
    root.style.removeProperty('--milkdown-vertical-writing-line-length')
    return
  }

  root.dataset.lineLength = String(lineLength)
  root.style.setProperty('--milkdown-vertical-writing-line-length', String(lineLength))
}

/** Create an editor action that changes the writing mode without rebuilding Milkdown. */
export function changeWritingMode(mode: WritingMode): (ctx: Ctx) => void {
  const validatedMode = validateWritingMode(mode)
  return (ctx) => ctx.set(writingModeCtx, validatedMode)
}

/** Create an editor action that changes or removes the line-length limit. */
export function changeLineLength(lineLength: number | null): (ctx: Ctx) => void {
  const validatedLineLength = validateLineLength(lineLength)
  return (ctx) => ctx.set(lineLengthCtx, validatedLineLength)
}

export function verticalWriting(options: VerticalWritingOptions = {}): MilkdownPlugin[] {
  const initialMode = validateWritingMode(options.mode ?? 'horizontal-tb')
  const initialLineLength = validateLineLength(options.lineLength ?? null)

  const plugin: MilkdownPlugin = (ctx) => {
    ctx.inject(writingModeCtx, initialMode)
    ctx.inject(lineLengthCtx, initialLineLength)

    const mode = ctx.use(writingModeCtx)
    const lineLength = ctx.use(lineLengthCtx)

    return async () => {
      await ctx.wait(EditorViewReady)

      // Milkdown resolves selector strings, Nodes, and null roots before
      // EditorViewReady. Work with its actual container instead of duplicating
      // rootCtx resolution here.
      const root = ctx.get(rootDOMCtx)
      if (!root) throw new Error('Milkdown root DOM is unavailable')
      const editor = ctx.get(editorViewCtx).dom

      let activeMode = mode.get()
      let pendingScrollProgress: number | undefined
      let restoreScrollFrame: number | undefined

      const updateLayout = () => {
        const nextMode = mode.get()
        const nextLineLength = validateLineLength(lineLength.get())
        const scrollProgress = pendingScrollProgress
          ?? readLogicalScrollProgress(root, activeMode)

        if (restoreScrollFrame !== undefined) {
          root.ownerDocument.defaultView?.cancelAnimationFrame(restoreScrollFrame)
          restoreScrollFrame = undefined
        }

        setWritingMode(root, nextMode)
        setLineLength(root, nextLineLength)
        activeMode = nextMode

        pendingScrollProgress = scrollProgress
        const restore = () => {
          restoreScrollFrame = undefined
          writeLogicalScrollProgress(root, nextMode, scrollProgress)
          pendingScrollProgress = undefined
        }
        const view = root.ownerDocument.defaultView
        if (view) restoreScrollFrame = view.requestAnimationFrame(restore)
        else restore()
      }

      const handleWheel = (event: WheelEvent) => {
        const writingMode = mode.get()
        if (!shouldHandleVerticalWheel(writingMode, event.deltaX, event.deltaY)) return

        if (root.scrollWidth <= root.clientWidth) return

        const view = root.ownerDocument.defaultView
        const computedLineHeight = view
          ? Number.parseFloat(view.getComputedStyle(editor).lineHeight)
          : Number.NaN
        const lineSize = Number.isFinite(computedLineHeight) ? computedLineHeight : 16
        const delta = wheelDeltaToPixels(event.deltaY, event.deltaMode, lineSize, editor.clientHeight)
        const previousScrollLeft = root.scrollLeft
        root.scrollLeft += verticalWheelDelta(writingMode, delta)
        if (root.scrollLeft !== previousScrollLeft) event.preventDefault()
      }

      root.classList.add('milkdown-vertical-writing')
      updateLayout()
      root.addEventListener('wheel', handleWheel, { passive: false })
      const removeModeWatcher = mode.on(updateLayout)
      const removeLineLengthWatcher = lineLength.on(updateLayout)

      return () => {
        removeModeWatcher()
        removeLineLengthWatcher()
        root.removeEventListener('wheel', handleWheel)
        if (restoreScrollFrame !== undefined) {
          root.ownerDocument.defaultView?.cancelAnimationFrame(restoreScrollFrame)
        }
        root.classList.remove('milkdown-vertical-writing')
        delete root.dataset.writingMode
        setLineLength(root, null)
        ctx.remove(writingModeCtx)
        ctx.remove(lineLengthCtx)
      }
    }
  }

  return [plugin]
}
