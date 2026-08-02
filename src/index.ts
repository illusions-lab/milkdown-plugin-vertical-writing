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
}

/** The current writing mode. Update it through `editor.action` for hot switching. */
export const writingModeCtx = createSlice<WritingMode>('horizontal-tb', 'writingMode')

const writingModes: readonly WritingMode[] = ['horizontal-tb', 'vertical-rl', 'vertical-lr']

function validateWritingMode(mode: WritingMode): WritingMode {
  if (!writingModes.includes(mode as WritingMode)) {
    throw new TypeError(`Invalid writing mode: ${String(mode)}`)
  }
  return mode
}

export function setWritingMode(root: HTMLElement, mode: WritingMode): void {
  root.dataset.writingMode = mode
}

/** Create an editor action that changes the writing mode without rebuilding Milkdown. */
export function changeWritingMode(mode: WritingMode): (ctx: Ctx) => void {
  const validatedMode = validateWritingMode(mode)
  return (ctx) => ctx.set(writingModeCtx, validatedMode)
}

export function verticalWriting(options: VerticalWritingOptions = {}): MilkdownPlugin[] {
  const initialMode = validateWritingMode(options.mode ?? 'horizontal-tb')

  const plugin: MilkdownPlugin = (ctx) => {
    ctx.inject(writingModeCtx, initialMode)

    const mode = ctx.use(writingModeCtx)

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

      const updateRoot = () => {
        const nextMode = mode.get()
        const scrollProgress = pendingScrollProgress
          ?? readLogicalScrollProgress(editor, activeMode)

        if (restoreScrollFrame !== undefined) {
          root.ownerDocument.defaultView?.cancelAnimationFrame(restoreScrollFrame)
          restoreScrollFrame = undefined
        }

        setWritingMode(root, nextMode)
        activeMode = nextMode

        pendingScrollProgress = scrollProgress
        const restore = () => {
          restoreScrollFrame = undefined
          writeLogicalScrollProgress(editor, nextMode, scrollProgress)
          pendingScrollProgress = undefined
        }
        const view = root.ownerDocument.defaultView
        if (view) restoreScrollFrame = view.requestAnimationFrame(restore)
        else restore()
      }

      const handleWheel = (event: WheelEvent) => {
        const writingMode = mode.get()
        if (!shouldHandleVerticalWheel(writingMode, event.deltaX, event.deltaY)) return

        if (editor.scrollWidth <= editor.clientWidth) return

        const view = root.ownerDocument.defaultView
        const computedLineHeight = view
          ? Number.parseFloat(view.getComputedStyle(editor).lineHeight)
          : Number.NaN
        const lineSize = Number.isFinite(computedLineHeight) ? computedLineHeight : 16
        const delta = wheelDeltaToPixels(event.deltaY, event.deltaMode, lineSize, editor.clientHeight)
        const previousScrollLeft = editor.scrollLeft
        editor.scrollLeft += verticalWheelDelta(writingMode, delta)
        if (editor.scrollLeft !== previousScrollLeft) event.preventDefault()
      }

      root.classList.add('milkdown-vertical-writing')
      updateRoot()
      editor.addEventListener('wheel', handleWheel, { passive: false })
      const removeModeWatcher = mode.on(updateRoot)

      return () => {
        removeModeWatcher()
        editor.removeEventListener('wheel', handleWheel)
        if (restoreScrollFrame !== undefined) {
          root.ownerDocument.defaultView?.cancelAnimationFrame(restoreScrollFrame)
        }
        root.classList.remove('milkdown-vertical-writing')
        delete root.dataset.writingMode
        ctx.remove(writingModeCtx)
      }
    }
  }

  return [plugin]
}
