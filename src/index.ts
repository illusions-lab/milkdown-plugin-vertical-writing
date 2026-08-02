import { editorViewCtx, EditorViewReady, rootDOMCtx } from '@milkdown/core'
import { createSlice, type Ctx, type MilkdownPlugin } from '@milkdown/ctx'
import {
  canScrollVertically,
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
      const rootState = {
        hadPluginClass: root.classList.contains('milkdown-vertical-writing'),
        writingMode: root.getAttribute('data-writing-mode'),
        lineLength: root.getAttribute('data-line-length'),
        lineLengthProperty: root.style.getPropertyValue('--milkdown-vertical-writing-line-length'),
        lineLengthPriority: root.style.getPropertyPriority('--milkdown-vertical-writing-line-length'),
      }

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
        if (view) {
          const nestedScroller = event.composedPath().find((target) => {
            if (target === root) return false
            if (!(target instanceof view.HTMLElement) || !root.contains(target)) return false
            const overflowY = view.getComputedStyle(target).overflowY
            return /^(auto|scroll|overlay)$/.test(overflowY)
              && canScrollVertically(target, event.deltaY)
          })
          if (nestedScroller) return
        }

        const computedLineHeight = view
          ? Number.parseFloat(view.getComputedStyle(editor).lineHeight)
          : Number.NaN
        const lineSize = Number.isFinite(computedLineHeight) ? computedLineHeight : 16
        const delta = wheelDeltaToPixels(event.deltaY, event.deltaMode, lineSize, root.clientHeight)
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
        if (!rootState.hadPluginClass) root.classList.remove('milkdown-vertical-writing')
        if (rootState.writingMode === null) delete root.dataset.writingMode
        else root.setAttribute('data-writing-mode', rootState.writingMode)
        if (rootState.lineLength === null) delete root.dataset.lineLength
        else root.setAttribute('data-line-length', rootState.lineLength)
        if (rootState.lineLengthProperty) {
          root.style.setProperty(
            '--milkdown-vertical-writing-line-length',
            rootState.lineLengthProperty,
            rootState.lineLengthPriority,
          )
        } else {
          root.style.removeProperty('--milkdown-vertical-writing-line-length')
        }
        ctx.remove(writingModeCtx)
        ctx.remove(lineLengthCtx)
      }
    }
  }

  return [plugin]
}
