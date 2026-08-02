import { defaultValueCtx, Editor, rootCtx } from '@milkdown/core'
import { commonmark } from '@milkdown/preset-commonmark'
import { nord } from '@milkdown/theme-nord'
import {
  changeWritingMode,
  verticalWriting,
  type WritingMode,
} from '../src/index'
import markdown from './content.md?raw'
import '../src/style.css'
import './style.css'

const root = document.querySelector<HTMLElement>('#editor')
if (!root) throw new Error('Editor root not found')

const editor = Editor.make()
  .config((ctx) => {
    ctx.set(rootCtx, root)
    ctx.set(defaultValueCtx, markdown)
  })
  .config(nord)
  .use(commonmark)
  .use(verticalWriting({ mode: 'vertical-rl', manuscriptGrid: false }))

const showError = (error: unknown) => {
  const status = document.querySelector<HTMLElement>('#status')
  if (status) {
    status.textContent = `Editor initialization failed: ${error instanceof Error ? error.message : String(error)}`
    status.dataset.error = 'true'
  }
  console.error(error)
}

editor.create().then(() => {
const status = document.querySelector<HTMLElement>('#status')

const updateStatus = (mode: WritingMode) => {
  if (status) status.textContent = `Mode: ${mode}`
}

const updateMode = (mode: WritingMode) => {
  editor.action(changeWritingMode(mode))
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
    button.dataset.active = String(button.dataset.mode === mode)
  })
  updateStatus(mode)
}

document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
  button.addEventListener('click', () => updateMode(button.dataset.mode as WritingMode))
})

updateMode('vertical-rl')
}).catch(showError)
