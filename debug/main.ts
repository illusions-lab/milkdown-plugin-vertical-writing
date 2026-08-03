import { defaultValueCtx, Editor, rootCtx } from '@milkdown/core'
import { commonmark } from '@milkdown/preset-commonmark'
import { nord } from '@milkdown/theme-nord'
import {
  changeLineLength,
  changeWritingMode,
  verticalWriting,
  type WritingMode,
} from '../src/index'
import markdown from './content.md?raw'
import '../src/style.css'
import './style.css'

const initialMode: WritingMode = 'vertical-rl'
const lineLengthEnabled = document.querySelector<HTMLInputElement>('#line-length-enabled')
const lineLengthInput = document.querySelector<HTMLInputElement>('#line-length')
const inputLineLength = lineLengthInput?.valueAsNumber
const configuredLineLength = inputLineLength !== undefined
  && Number.isInteger(inputLineLength)
  && inputLineLength > 0
  ? inputLineLength
  : 40
const initialLineLength = lineLengthEnabled?.checked ? configuredLineLength : null

const editor = Editor.make()
  .config((ctx) => {
    ctx.set(rootCtx, '#editor')
    ctx.set(defaultValueCtx, markdown)
  })
  .config(nord)
  .use(commonmark)
  .use(verticalWriting({ mode: initialMode, lineLength: initialLineLength ?? undefined }))

const showError = (error: unknown) => {
  const status = document.querySelector<HTMLElement>('#status')
  if (status) {
    status.textContent = `Editor initialization failed: ${error instanceof Error ? error.message : String(error)}`
    status.dataset.error = 'true'
  }
  console.error(error)
}

editor.create().then(() => {
  Object.assign(window, {
    __verticalWritingTestApi: {
      destroy: () => editor.destroy(),
    },
  })
  const status = document.querySelector<HTMLElement>('#status')
  let activeMode: WritingMode = initialMode
  let activeLineLength: number | null = initialLineLength

  if (lineLengthInput) lineLengthInput.disabled = !lineLengthEnabled?.checked

  const updateStatus = () => {
    if (status) {
      const lineLength = activeLineLength === null ? 'unrestricted' : `${activeLineLength} ic`
      status.textContent = `Mode: ${activeMode}; line length: ${lineLength}`
    }
  }

  const updateMode = (mode: WritingMode) => {
    editor.action(changeWritingMode(mode))
    activeMode = mode
    document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
      button.dataset.active = String(button.dataset.mode === mode)
    })
    updateStatus()
  }

  const updateLineLength = (lineLength: number | null) => {
    editor.action(changeLineLength(lineLength))
    activeLineLength = lineLength
    updateStatus()
  }

  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
    button.addEventListener('click', () => updateMode(button.dataset.mode as WritingMode))
  })

  lineLengthInput?.addEventListener('change', () => {
    const value = lineLengthInput.valueAsNumber
    if (lineLengthEnabled?.checked && Number.isInteger(value) && value > 0) {
      updateLineLength(value)
    }
  })
  lineLengthEnabled?.addEventListener('change', () => {
    if (lineLengthInput) lineLengthInput.disabled = !lineLengthEnabled.checked

    if (!lineLengthEnabled.checked) {
      updateLineLength(null)
      return
    }

    const value = lineLengthInput?.valueAsNumber
    if (value !== undefined && Number.isInteger(value) && value > 0) {
      updateLineLength(value)
    }
  })

  updateMode(initialMode)
}).catch(showError)
