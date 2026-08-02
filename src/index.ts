import { rootCtx } from '@milkdown/core'
import { createSlice, type Ctx, type MilkdownPlugin } from '@milkdown/ctx'
import {
  readLogicalScrollProgress,
  verticalWheelDelta,
  wheelDeltaToPixels,
  writeLogicalScrollProgress,
  type WritingMode,
} from './scroll'

export type { WritingMode } from './scroll'

export interface VerticalWritingOptions {
  /** CSS writing mode applied to the Milkdown root. Defaults to `horizontal-tb`. */
  readonly mode?: WritingMode
  /** Adds the manuscript-grid presentation class. Defaults to `false`. */
  readonly manuscriptGrid?: boolean
}

/** The current writing mode. Update it through `editor.action` for hot switching. */
export const writingModeCtx = createSlice<WritingMode>('horizontal-tb', 'writingMode')

/** Whether the manuscript grid is enabled. Update it through `editor.action`. */
export const manuscriptGridCtx = createSlice(false, 'manuscriptGrid')

const writingModes: readonly WritingMode[] = ['horizontal-tb', 'vertical-rl', 'vertical-lr']

const defaultOptions: Required<VerticalWritingOptions> = {
  mode: 'horizontal-tb',
  manuscriptGrid: false,
}

function validateWritingMode(mode: WritingMode): WritingMode {
  if (!writingModes.includes(mode as WritingMode)) {
    throw new TypeError(`Invalid writing mode: ${String(mode)}`)
  }
  return mode
}

function resolveOptions(options: VerticalWritingOptions): Required<VerticalWritingOptions> {
  const mode = validateWritingMode(options.mode ?? defaultOptions.mode)
  const manuscriptGrid = options.manuscriptGrid ?? defaultOptions.manuscriptGrid

  if (typeof manuscriptGrid !== 'boolean') {
    throw new TypeError('The manuscriptGrid option must be a boolean')
  }

  return { mode, manuscriptGrid }
}

export function setWritingMode(root: HTMLElement, mode: WritingMode): void {
  root.dataset.writingMode = mode
}

/** Create an editor action that changes the writing mode without rebuilding Milkdown. */
export function changeWritingMode(mode: WritingMode): (ctx: Ctx) => void {
  const validatedMode = validateWritingMode(mode)
  return (ctx) => ctx.set(writingModeCtx, validatedMode)
}

/** Create an editor action that toggles the manuscript grid without rebuilding Milkdown. */
export function changeManuscriptGrid(enabled: boolean): (ctx: Ctx) => void {
  if (typeof enabled !== 'boolean') {
    throw new TypeError('The manuscriptGrid value must be a boolean')
  }
  return (ctx) => ctx.set(manuscriptGridCtx, enabled)
}

export function verticalWriting(options: VerticalWritingOptions = {}): MilkdownPlugin[] {
  const resolvedOptions = resolveOptions(options)

  const plugin: MilkdownPlugin = (ctx) => {
    ctx.inject(writingModeCtx, resolvedOptions.mode)
    ctx.inject(manuscriptGridCtx, resolvedOptions.manuscriptGrid)

    const mode = ctx.use(writingModeCtx)
    const manuscriptGrid = ctx.use(manuscriptGridCtx)

    // Configuration callbacks run after plugin functions are prepared. Resolve
    // rootCtx here, inside the handler, so applications can configure a custom
    // editor root before this plugin touches the DOM.
    return async () => {
      const root = ctx.get(rootCtx)
      if (!(root instanceof HTMLElement)) throw new Error('Milkdown root must be an HTMLElement')

      let activeMode = mode.get()
      let restoreScrollFrame: number | undefined

      const updateRoot = () => {
        const editor = root.querySelector<HTMLElement>('.editor')
        const scrollProgress = editor ? readLogicalScrollProgress(editor, activeMode) : 0
        const nextMode = mode.get()

        if (restoreScrollFrame !== undefined) {
          root.ownerDocument.defaultView?.cancelAnimationFrame(restoreScrollFrame)
          restoreScrollFrame = undefined
        }

        setWritingMode(root, mode.get())
        root.dataset.manuscriptGrid = String(manuscriptGrid.get())
        activeMode = nextMode

        if (editor) {
          const restore = () => {
            restoreScrollFrame = undefined
            writeLogicalScrollProgress(editor, nextMode, scrollProgress)
          }
          const view = root.ownerDocument.defaultView
          if (view) restoreScrollFrame = view.requestAnimationFrame(restore)
          else restore()
        }
      }

      const handleWheel = (event: WheelEvent) => {
        const writingMode = mode.get()
        if (writingMode === 'horizontal-tb' || event.deltaX !== 0 || event.deltaY === 0) return

        const editor = root.querySelector<HTMLElement>('.editor')
        if (!editor || editor.scrollWidth <= editor.clientWidth) return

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
      root.addEventListener('wheel', handleWheel, { passive: false })
      const removeModeWatcher = mode.on(updateRoot)
      const removeGridWatcher = manuscriptGrid.on(updateRoot)

      return () => {
        removeModeWatcher()
        removeGridWatcher()
        root.removeEventListener('wheel', handleWheel)
        if (restoreScrollFrame !== undefined) {
          root.ownerDocument.defaultView?.cancelAnimationFrame(restoreScrollFrame)
        }
        root.classList.remove('milkdown-vertical-writing')
        delete root.dataset.writingMode
        delete root.dataset.manuscriptGrid
        ctx.remove(writingModeCtx).remove(manuscriptGridCtx)
      }
    }
  }

  return [plugin]
}
